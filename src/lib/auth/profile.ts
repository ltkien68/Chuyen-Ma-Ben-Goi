"use server";

import { prisma } from "@/lib/db";
import { userReadDays, userTags, type GenreTag } from "@/lib/ranking";
import { uploadToCloudinary } from "@/lib/admin/cloudinary";
import { enabledProviders, isProvider, providerColumn, providerLabel, type Provider } from "./oauth";
import { hashPassword, verifyPassword } from "./password";
import { clearOAuthProof, currentUser, hasOAuthProof, setAccess, startUserSession, toSession } from "./session";

export type LinkedAccount = { provider: Provider; label: string; linked: boolean };
export type Profile = { name: string; login: string; avatar: string | null; tagGenreId: number | null; tagTier: number | null; tags: GenreTag[]; days: { day: string; chapters: number }[]; links: LinkedAccount[]; needsCurrent: boolean };
export type ProfileState = { error?: string; ok?: string };

const MAX_AVATAR_BYTES = 500_000; // ảnh đã cắt 400x400 WebP chỉ khoảng 20–60 KB

/** Thông tin tài khoản đang đăng nhập, hoặc null. */
export async function getProfile(): Promise<Profile | null> {
  const me = await currentUser();
  if (!me) return null;
  const [u, tags, days, proof] = await Promise.all([
    prisma.user.findUnique({ where: { id: me.id }, select: { name: true, username: true, email: true, avatarUrl: true, tagGenreId: true, tagTier: true, googleId: true } }),
    userTags(me.id),
    userReadDays(me.id),
    hasOAuthProof(me.id),
  ]);
  if (!u) return null;
  // Chỉ gửi xuống trình duyệt là đã liên kết hay chưa, không gửi mã của Google.
  const links = enabledProviders().map((p) => ({ provider: p, label: providerLabel(p), linked: Boolean(u[providerColumn(p)]) }));
  return { name: u.name, login: u.username ?? u.email ?? "", avatar: u.avatarUrl, tagGenreId: u.tagGenreId, tagTier: u.tagTier, tags, days, links, needsCurrent: !proof };
}

export async function unlinkAccount(provider: string): Promise<ProfileState> {
  const me = await currentUser();
  if (!me) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  if (!isProvider(provider)) return { error: "Không hợp lệ." };
  // Tài khoản đăng ký bằng Google không có tên đăng nhập: hủy liên kết là mất đường vào.
  const u = await prisma.user.findUnique({ where: { id: me.id }, select: { username: true, email: true } });
  if (!u?.username && !u?.email) return { error: "Đây là cách đăng nhập duy nhất của tài khoản nên không hủy được." };
  await prisma.user.update({ where: { id: me.id }, data: { [providerColumn(provider)]: null } });
  return { ok: `Đã hủy liên kết ${providerLabel(provider)}.` };
}

// Lưu thay đổi rồi ký lại access token, để header thấy tên / ảnh mới ngay.
async function saveUser(id: number, data: { name?: string; avatarUrl?: string | null }) {
  const u = await prisma.user.update({ where: { id }, data });
  await setAccess(toSession(u));
}

export async function updateName(_: ProfileState, fd: FormData): Promise<ProfileState> {
  const me = await currentUser();
  if (!me) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  const name = String(fd.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 40) return { error: "Tên hiển thị cần từ 2 đến 40 ký tự." };
  await saveUser(me.id, { name });
  return { ok: "Đã đổi tên." };
}

export async function changePassword(_: ProfileState, fd: FormData): Promise<ProfileState> {
  const me = await currentUser();
  if (!me) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("password") ?? "");
  if (next.length < 8 || next.length > 128) return { error: "Mật khẩu mới cần từ 8 đến 128 ký tự." };
  if (next !== String(fd.get("confirm") ?? "")) return { error: "Hai lần nhập mật khẩu mới không khớp." };

  const u = await prisma.user.findUnique({ where: { id: me.id } });
  // Vừa đăng nhập bằng Google (quên mật khẩu) thì không hỏi mật khẩu cũ.
  if (!u || (!(await hasOAuthProof(u.id)) && !(await verifyPassword(current, u.passwordHash)))) return { error: "Mật khẩu hiện tại không đúng." };
  await clearOAuthProof();

  await prisma.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(next) } });
  // Đăng xuất mọi thiết bị khác: thu hồi hết refresh token rồi cấp phiên mới cho thiết bị này.
  await prisma.refreshToken.updateMany({ where: { userId: u.id, revokedAt: null }, data: { revokedAt: new Date() } });
  await startUserSession(toSession(u));
  return { ok: "Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất." };
}

export async function uploadAvatar(fd: FormData): Promise<{ url?: string; error?: string }> {
  const me = await currentUser();
  if (!me) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  const file = fd.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/")) return { error: "Hãy chọn một file ảnh." };
  if (file.size > MAX_AVATAR_BYTES) return { error: "Ảnh quá lớn." };
  try {
    const url = await uploadToCloudinary(file, "chuyen-ma-ben-goi/avatar");
    await saveUser(me.id, { avatarUrl: url });
    return { url };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Không tải được ảnh lên." };
  }
}

export async function removeAvatar(): Promise<void> {
  const me = await currentUser();
  if (me) await saveUser(me.id, { avatarUrl: null });
}

/** Chọn danh hiệu hiển thị (genreId null = ẩn; tier null = theo bậc cao nhất). Chỉ nhận bậc đã mở khóa. */
export async function setTag(genreId: number | null, tier: number | null = null): Promise<ProfileState> {
  const me = await currentUser();
  if (!me) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  if (genreId !== null) {
    if (!Number.isInteger(genreId)) return { error: "Danh hiệu không hợp lệ." };
    const tag = (await userTags(me.id)).find((t) => t.genreId === genreId);
    if (!tag?.level) return { error: "Bạn chưa mở khóa danh hiệu này." };
    if (tier !== null && !(Number.isInteger(tier) && tier >= 1 && tier <= tag.level)) return { error: "Bạn chưa mở khóa bậc này." };
  }
  await prisma.user.update({ where: { id: me.id }, data: { tagGenreId: genreId, tagTier: genreId === null ? null : tier } });
  return { ok: genreId === null ? "Đã ẩn danh hiệu." : "Đã đổi danh hiệu hiển thị." };
}
