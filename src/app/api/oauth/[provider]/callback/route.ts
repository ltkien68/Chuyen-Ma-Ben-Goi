import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { uploadToCloudinary } from "@/lib/admin/cloudinary";
import { byProvider, fetchOAuthProfile, isProvider, type OAuthProfile, type Provider } from "@/lib/auth/oauth";
import { hashPassword } from "@/lib/auth/password";
import { currentUser, setAccess, setOAuthProof, startUserSession, toSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

/**
  Đăng nhập vào tài khoản đã liên kết; `create` (đi từ trang đăng ký) thì chưa có sẽ tạo mới bằng tên và ảnh Google.
  Trả về đường dẫn sẽ chuyển tới.
*/
async function signIn(provider: Provider, profile: OAuthProfile, create: boolean) {
  let user = await prisma.user.findUnique({ where: byProvider(provider, profile.id) });
  const isNew = !user && create;
  if (isNew) {
    const name = profile.name.trim().slice(0, 40) || "Người đọc";
    // Không tên đăng nhập, mật khẩu là chuỗi ngẫu nhiên không ai biết: chỉ vào được bằng Google.
    user = await prisma.user.create({ data: { name, passwordHash: await hashPassword(randomUUID()), ...byProvider(provider, profile.id) } });
  }
  if (!user) return "/dang-nhap?loi=chua-lien-ket";
  await startUserSession(toSession(user));
  await setOAuthProof(user.id); // cho phép đặt lại mật khẩu trong 10 phút mà không cần mật khẩu cũ
  if (isNew) await fillProfile(user.id, profile); // tên đã có, còn lại là chép ảnh
  return "/";
}

/** Chép ảnh về Cloudinary (trang chỉ hiển thị ảnh do chính mình lưu). Lỗi thì bỏ qua, việc liên kết vẫn xong. */
async function copyAvatar(url: string) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    const image = await res.blob();
    if (!res.ok || !image.type.startsWith("image/") || image.size > 500_000) return null;
    return await uploadToCloudinary(image, "chuyen-ma-ben-goi/avatar");
  } catch (e) {
    console.error(e);
    return null;
  }
}

/** Người chưa tự đặt tên (tên còn trùng tên đăng nhập) hoặc chưa có ảnh thì lấy của Google. */
async function fillProfile(userId: number, profile: OAuthProfile) {
  const u = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const name = profile.name.trim().slice(0, 40);
  const newName = u.name === u.username && name.length >= 2 ? name : undefined;
  const avatarUrl = !u.avatarUrl && profile.picture ? await copyAvatar(profile.picture) : null;
  if (!newName && !avatarUrl) return;
  const saved = await prisma.user.update({ where: { id: userId }, data: { name: newName, avatarUrl: avatarUrl ?? undefined } });
  await setAccess(toSession(saved)); // ký lại token để header hiện tên và ảnh mới ngay
}

/** Gắn mã Google vào tài khoản đã bấm nút liên kết. */
async function link(provider: Provider, profile: OAuthProfile, userId: number) {
  if ((await currentUser())?.id !== userId) return "/dang-nhap?loi=het-han";
  try {
    await prisma.user.update({ where: { id: userId }, data: byProvider(provider, profile.id) });
  } catch (e) {
    // Cột unique: tài khoản Google này đang gắn với người khác.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return "/tai-khoan?loi=da-dung";
    throw e;
  }
  await fillProfile(userId, profile);
  return "/tai-khoan";
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isProvider(provider)) return new Response(null, { status: 404 });

  const jar = await cookies();
  const [savedProvider, linkTo, savedState] = jar.get("oauth_state")?.value.split(".") ?? [];
  jar.delete({ name: "oauth_state", path: "/api/oauth" });

  const back = Number(linkTo) > 0 ? "/tai-khoan" : linkTo === "moi" ? "/dang-ky" : "/dang-nhap";
  const code = req.nextUrl.searchParams.get("code");
  if (!code) redirect(`${back}?loi=huy`); // bấm Hủy ở trang đồng ý
  if (savedProvider !== provider || !savedState || savedState !== req.nextUrl.searchParams.get("state")) redirect(`${back}?loi=het-han`);

  let to: string;
  try {
    const profile = await fetchOAuthProfile(provider, code, `${req.nextUrl.origin}/api/oauth/${provider}/callback`);
    to = Number(linkTo) > 0 ? await link(provider, profile, Number(linkTo)) : await signIn(provider, profile, linkTo === "moi");
  } catch (e) {
    console.error(e);
    to = `${back}?loi=that-bai`;
  }
  redirect(to);
}
