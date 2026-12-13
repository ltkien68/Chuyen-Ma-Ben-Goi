import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { authorizeUrl, isProvider } from "@/lib/auth/oauth";

/** Bấm nút "Tiếp tục với ...": ghi state chống giả mạo rồi chuyển sang Google / Facebook. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isProvider(provider)) return new Response(null, { status: 404 });

  const state = randomBytes(24).toString("base64url");
  const url = authorizeUrl(provider, `${req.nextUrl.origin}/api/oauth/${provider}/callback`, state);
  if (!url) return new Response(null, { status: 404 });

  (await cookies()).set("oauth_state", `${provider}.${state}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/oauth",
    maxAge: 600,
  });
  redirect(url);
}
