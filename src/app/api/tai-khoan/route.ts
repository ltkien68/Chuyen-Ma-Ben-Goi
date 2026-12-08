import { currentUser } from "@/lib/auth/session";
import { userStreak } from "@/lib/ranking";

// Header gọi route này để biết ai đang đăng nhập, nhờ vậy các trang vẫn được cache chung cho mọi người.
// POST: cookie SameSite=Lax không đi kèm POST từ trang khác, và route này có thể ghi cookie (làm mới token).
export async function POST() {
  const user = await currentUser();
  const streak = user && (await userStreak(user.id));
  return Response.json({ user: user && { name: user.name, avatar: user.avatar, streak } }, { headers: { "Cache-Control": "no-store" } });
}
