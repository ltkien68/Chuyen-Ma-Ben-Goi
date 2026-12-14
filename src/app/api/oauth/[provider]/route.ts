import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { authorizeUrl, isProvider } from "@/lib/auth/oauth";
import { currentUser } from "@/lib/auth/session";

/**
  Chuyển sang Google. `?lien-ket=1` là liên kết vào tài khoản đang đăng nhập, `?dang-ky=1` là đăng ký, không có thì là đăng nhập.
  Cookie ghi kèm state chống giả mạo và mục đích: id người yêu cầu liên kết, "moi" = đăng ký, 0 = đăng nhập.
*/
export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isProvider(provider)) return new Response(null, { status: 404 });

  const state = randomBytes(24).toString("base64url");
  const url = authorizeUrl(provider, `${req.nextUrl.origin}/api/oauth/${provider}/callback`, state);
  if (!url) return new Response(null, { status: 404 });

  let linkTo: number | "moi" = req.nextUrl.searchParams.has("dang-ky") ? "moi" : 0;
  if (req.nextUrl.searchParams.has("lien-ket")) {
    const me = await currentUser();
    if (!me) redirect("/dang-nhap");
    linkTo = me.id;
  }

  (await cookies()).set("oauth_state", `${provider}.${linkTo}.${state}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/oauth",
    maxAge: 600,
  });
  redirect(url);
}
