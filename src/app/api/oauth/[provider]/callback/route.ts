import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { byProvider, fetchOAuthId, isProvider, type Provider } from "@/lib/auth/oauth";
import { currentUser, setOAuthProof, startUserSession, toSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

/** Đăng nhập vào tài khoản đã liên kết. Trả về đường dẫn sẽ chuyển tới. */
async function signIn(provider: Provider, oauthId: string) {
  const user = await prisma.user.findUnique({ where: byProvider(provider, oauthId) });
  if (!user) return "/dang-nhap?loi=chua-lien-ket";
  await startUserSession(toSession(user));
  await setOAuthProof(user.id); // cho phép đặt lại mật khẩu trong 10 phút mà không cần mật khẩu cũ
  return "/";
}

/** Gắn mã Google / Facebook vào tài khoản đã bấm nút liên kết. */
async function link(provider: Provider, oauthId: string, userId: number) {
  if ((await currentUser())?.id !== userId) return "/dang-nhap?loi=het-han";
  try {
    await prisma.user.update({ where: { id: userId }, data: byProvider(provider, oauthId) });
  } catch (e) {
    // Cột unique: tài khoản Google / Facebook này đang gắn với người khác.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return "/tai-khoan?loi=da-dung";
    throw e;
  }
  return "/tai-khoan";
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isProvider(provider)) return new Response(null, { status: 404 });

  const jar = await cookies();
  const [savedProvider, linkTo, savedState] = jar.get("oauth_state")?.value.split(".") ?? [];
  jar.delete({ name: "oauth_state", path: "/api/oauth" });

  const back = Number(linkTo) > 0 ? "/tai-khoan" : "/dang-nhap";
  const code = req.nextUrl.searchParams.get("code");
  if (!code) redirect(`${back}?loi=huy`); // bấm Hủy ở trang đồng ý
  if (savedProvider !== provider || !savedState || savedState !== req.nextUrl.searchParams.get("state")) redirect(`${back}?loi=het-han`);

  let to: string;
  try {
    const oauthId = await fetchOAuthId(provider, code, `${req.nextUrl.origin}/api/oauth/${provider}/callback`);
    to = Number(linkTo) > 0 ? await link(provider, oauthId, Number(linkTo)) : await signIn(provider, oauthId);
  } catch (e) {
    console.error(e);
    to = `${back}?loi=that-bai`;
  }
  redirect(to);
}
