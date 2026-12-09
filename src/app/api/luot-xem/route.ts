import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { isAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";
import { vnDay } from "@/lib/streak";

const COOKIE = "khach";
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;

/** Ghi một lượt xem trang. Bỏ qua: quản trị viên đang đăng nhập, bot, đường dẫn lạ. */
export async function POST(req: Request) {
  const path = await req.json().then((b) => b?.path, () => null);
  if (typeof path !== "string" || !path.startsWith("/") || path.length > 200 || path.startsWith("/quan-tri")) {
    return new Response(null, { status: 400 });
  }
  if (BOT.test(req.headers.get("user-agent") ?? "") || (await isAdmin())) return new Response(null, { status: 204 });

  const jar = await cookies();
  let visitor = jar.get(COOKIE)?.value;
  if (!visitor || visitor.length > 36) {
    visitor = randomUUID();
    jar.set(COOKIE, visitor, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 365 * 86400 });
  }

  const day = new Date(vnDay());
  await prisma.visit.upsert({
    where: { day_visitor_path: { day, visitor, path } },
    create: { day, visitor, path },
    update: { views: { increment: 1 } },
  });
  return new Response(null, { status: 204 });
}
