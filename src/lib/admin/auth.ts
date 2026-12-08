import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "qt_session";
const MAX_AGE = 7 * 24 * 60 * 60; // 7 ngày

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (!s || s.length < 32) throw new Error("Thiếu ADMIN_SECRET (ít nhất 32 ký tự) trong .env");
  return s;
}

const sign = (exp: string) => createHmac("sha256", secret()).update(exp).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw) && safeEqual(input, pw!);
}

export async function startSession() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [exp, sig] = value.split(".");
  return Number(exp) > Date.now() / 1000 && Boolean(sig) && safeEqual(sig, sign(exp));
}

/** Gọi ở đầu MỌI trang và server action quản trị. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/quan-tri/dang-nhap");
}
