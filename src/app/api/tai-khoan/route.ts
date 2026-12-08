import { currentUser } from "@/lib/auth/session";

// Header gọi route này để biết ai đang đăng nhập, nhờ vậy các trang vẫn được cache chung cho mọi người.
// POST: cookie SameSite=Lax không đi kèm POST từ trang khác, và route này có thể ghi cookie (làm mới token).
export async function POST() {
  const user = await currentUser();
  return Response.json({ user: user && { name: user.name, avatar: user.avatar } }, { headers: { "Cache-Control": "no-store" } });
}
