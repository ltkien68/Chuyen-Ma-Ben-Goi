import { createHash, hkdfSync, randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { prisma } from "@/lib/db";

/*
  Access token: JWT HS256 sống 15 phút, chỉ cần kiểm chữ ký, không hỏi database.
  Refresh token: chuỗi ngẫu nhiên sống 30 ngày, database chỉ giữ hash SHA-256.
  Mỗi lần làm mới: thu hồi token cũ, cấp token mới cùng `family`.
  Nếu một token đã thu hồi bị dùng lại (có thể bị lộ) thì thu hồi cả family, buộc đăng nhập lại.
*/

const ACCESS = "nd_at";
const REFRESH = "nd_rt";
const HINT = "nd_on"; // không bí mật, chỉ để trình duyệt biết có nên hỏi /api/tai-khoan không
const PROOF = "nd_op";
const PROOF_TTL = 10 * 60;
const ACCESS_TTL = 15 * 60;
const REFRESH_TTL = 30 * 24 * 60 * 60;
const REUSE_GRACE_MS = 10_000; // 2 tab cùng làm mới một lúc thì tab sau không bị coi là đánh cắp

export type SessionUser = { id: number; name: string; avatar: string | null };
export const toSession = (u: { id: number; name: string; avatarUrl: string | null }): SessionUser => ({ id: u.id, name: u.name, avatar: u.avatarUrl });

let key: Uint8Array | undefined;
function jwtKey() {
  const s = process.env.ADMIN_SECRET;
  if (!s || s.length < 32) throw new Error("Thiếu ADMIN_SECRET (ít nhất 32 ký tự).");
  // Tách khóa riêng cho JWT người đọc từ ADMIN_SECRET, khỏi phải thêm biến môi trường mới.
  return (key ??= new Uint8Array(hkdfSync("sha256", s, "", "chuyen-ma/jwt-nguoi-doc", 32)));
}

const sha256 = (v: string) => createHash("sha256").update(v).digest("base64url");

const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

/** Ký lại access token, ví dụ sau khi đổi tên hoặc ảnh đại diện. Chỉ dùng trong Server Action / Route Handler. */
export async function setAccess(user: SessionUser) {
  const access = await new SignJWT({ name: user.name, avatar: user.avatar })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL}s`)
    .sign(jwtKey());
  (await cookies()).set(ACCESS, access, { ...cookieBase, maxAge: ACCESS_TTL });
}

async function setCookies(user: SessionUser, refresh: string) {
  await setAccess(user);
  const jar = await cookies();
  jar.set(REFRESH, refresh, { ...cookieBase, maxAge: REFRESH_TTL });
  jar.set(HINT, "1", { ...cookieBase, httpOnly: false, maxAge: REFRESH_TTL });
}

async function clearCookies() {
  const jar = await cookies();
  [ACCESS, REFRESH, HINT, PROOF].forEach((n) => jar.delete(n));
}

// Bằng chứng "vừa đăng nhập bằng Google / Facebook". Ký bằng khóa riêng để không dùng thay access token được.
const proofKey = () => new Uint8Array(hkdfSync("sha256", jwtKey(), "", "chuyen-ma/vua-dang-nhap-oauth", 32));

export async function setOAuthProof(userId: number) {
  const proof = await new SignJWT().setProtectedHeader({ alg: "HS256" }).setSubject(String(userId)).setExpirationTime(`${PROOF_TTL}s`).sign(proofKey());
  (await cookies()).set(PROOF, proof, { ...cookieBase, maxAge: PROOF_TTL });
}

export async function hasOAuthProof(userId: number) {
  const token = (await cookies()).get(PROOF)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, proofKey(), { algorithms: ["HS256"] });
    return Number(payload.sub) === userId;
  } catch {
    return false;
  }
}

export async function clearOAuthProof() {
  (await cookies()).delete(PROOF);
}

async function newRefreshToken(userId: number, family: string) {
  const token = randomBytes(32).toString("base64url");
  await prisma.refreshToken.create({
    data: { userId, family, tokenHash: sha256(token), expiresAt: new Date(Date.now() + REFRESH_TTL * 1000) },
  });
  return token;
}

/** Gọi sau khi đăng ký hoặc đăng nhập thành công. Chỉ dùng trong Server Action / Route Handler. */
export async function startUserSession(user: SessionUser) {
  await setCookies(user, await newRefreshToken(user.id, randomUUID()));
}

/** Đọc access token. Dùng được cả trong Server Component (không ghi cookie). */
export async function readUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(ACCESS)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtKey(), { algorithms: ["HS256"] });
    return { id: Number(payload.sub), name: String(payload.name), avatar: typeof payload.avatar === "string" ? payload.avatar : null };
  } catch {
    return null; // hết hạn hoặc sai chữ ký
  }
}

async function rotate(): Promise<SessionUser | null> {
  const token = (await cookies()).get(REFRESH)?.value;
  if (!token) return null;
  const row = await prisma.refreshToken.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!row) return clearCookies().then(() => null);

  if (row.revokedAt) {
    // Vừa bị request song song làm mới: vẫn nhận người dùng cho request này, cookie mới do request kia gửi về.
    if (Date.now() - row.revokedAt.getTime() <= REUSE_GRACE_MS) return toSession(row.user);
    await prisma.refreshToken.updateMany({ where: { family: row.family, revokedAt: null }, data: { revokedAt: new Date() } });
    await clearCookies();
    return null;
  }
  if (row.expiresAt < new Date()) return clearCookies().then(() => null);

  // Chỉ một request thắng khi 2 request cùng làm mới bằng một token.
  const user = toSession(row.user);
  const { count } = await prisma.refreshToken.updateMany({ where: { id: row.id, revokedAt: null }, data: { revokedAt: new Date() } });
  if (count === 0) return user; // request song song đã làm mới trước, xem nhánh ân hạn ở trên

  await setCookies(user, await newRefreshToken(user.id, row.family));
  return user;
}

/** Người dùng hiện tại, tự làm mới khi access token hết hạn. Chỉ dùng trong Server Action / Route Handler. */
export async function currentUser() {
  return (await readUser()) ?? (await rotate());
}

export async function endUserSession() {
  const token = (await cookies()).get(REFRESH)?.value;
  if (token) {
    const row = await prisma.refreshToken.findUnique({ where: { tokenHash: sha256(token) } });
    if (row) await prisma.refreshToken.updateMany({ where: { family: row.family, revokedAt: null }, data: { revokedAt: new Date() } });
  }
  await clearCookies();
}
