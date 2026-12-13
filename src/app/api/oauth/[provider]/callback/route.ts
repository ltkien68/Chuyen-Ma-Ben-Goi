import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { fetchOAuthProfile, isProvider, oauthMarker, type Provider } from "@/lib/auth/oauth";
import { startUserSession, toSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

/** Đăng nhập (hoặc tạo tài khoản) cho người vừa đồng ý ở Google / Facebook. Trả về mã lỗi, hoặc null nếu xong. */
async function signIn(provider: Provider, code: string, redirectUri: string) {
  const { email, name } = await fetchOAuthProfile(provider, code, redirectUri);
  if (!email || email.length > 254) return "khong-email";

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const shown = name.trim().slice(0, 40);
    user = await prisma.user.create({ data: { email, name: shown.length >= 2 ? shown : "Bạn đọc", passwordHash: oauthMarker(provider) } });
  } else if (user.passwordHash !== oauthMarker(provider)) {
    // Không tự gộp: đăng ký bằng mật khẩu không xác minh email, gộp vào có thể trao tài khoản cho người lạ.
    return user.passwordHash.startsWith("oauth:") ? "ben-khac" : "da-co-mat-khau";
  }
  await startUserSession(toSession(user));
  return null;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isProvider(provider)) return new Response(null, { status: 404 });

  const jar = await cookies();
  const saved = jar.get("oauth_state")?.value;
  jar.delete({ name: "oauth_state", path: "/api/oauth" });

  const code = req.nextUrl.searchParams.get("code");
  if (!code) redirect("/dang-nhap?loi=huy"); // bấm Hủy ở trang đồng ý
  if (saved !== `${provider}.${req.nextUrl.searchParams.get("state")}`) redirect("/dang-nhap?loi=het-han");

  let error: string | null;
  try {
    error = await signIn(provider, code, `${req.nextUrl.origin}/api/oauth/${provider}/callback`);
  } catch (e) {
    console.error(e);
    error = "that-bai";
  }
  redirect(error ? `/dang-nhap?loi=${error}` : "/");
}
