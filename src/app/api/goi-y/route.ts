import type { NextRequest } from "next/server";
import { suggestStories } from "@/lib/queries";

// GET /api/goi-y?q=... -> tối đa 6 truyện khớp tên, cho ô tìm kiếm
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (!q) return Response.json([]);
  return Response.json(await suggestStories(q));
}
