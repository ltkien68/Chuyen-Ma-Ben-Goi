"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { currentUser } from "@/lib/auth/session";
import { findBanned } from "@/lib/banned";
import { recount } from "@/lib/ratings";

export type MyReview = { stars: number; content: string; rejected: boolean };
export type ReviewState = { error?: string; ok?: string };

const MAX_CONTENT = 1000;

/** Đánh giá của người đang đăng nhập cho truyện này. undefined = chưa đăng nhập, null = chưa đánh giá. */
export async function getMyReview(storyId: number): Promise<MyReview | null | undefined> {
  const me = await currentUser();
  if (!me) return undefined;
  if (!Number.isInteger(storyId)) return null;
  const r = await prisma.review.findUnique({
    where: { userId_storyId: { userId: me.id, storyId } },
    select: { stars: true, content: true, rejected: true },
  });
  return r && { ...r, content: r.content ?? "" };
}

/** Lưu (hoặc sửa) đánh giá. stars tính bằng nửa sao, 1..10. Cảm nghĩ có từ cấm thì từ chối, không lưu. */
export async function saveReview(storyId: number, stars: number, content: string): Promise<ReviewState> {
  const me = await currentUser();
  if (!me) return { error: "Hãy đăng nhập để đánh giá." };
  if (!Number.isInteger(storyId)) return { error: "Truyện không tồn tại." };
  if (!Number.isInteger(stars) || stars < 1 || stars > 10) return { error: "Hãy chọn số sao." };
  const text = String(content ?? "").normalize("NFC").trim(); // NFC để admin dò từ cấm bằng ILIKE khớp được
  if (text.length > MAX_CONTENT) return { error: `Cảm nghĩ tối đa ${MAX_CONTENT} ký tự.` };

  const story = await prisma.story.findUnique({ where: { id: storyId }, select: { slug: true } });
  if (!story) return { error: "Truyện không tồn tại." };

  if (text) {
    const words = (await prisma.bannedWord.findMany({ select: { word: true } })).map((w) => w.word);
    const hit = findBanned(text, words);
    if (hit) return { error: `Cảm nghĩ có từ không phù hợp ("${hit}"). Hãy sửa lại rồi gửi lần nữa.` };
  }

  const data = { stars, content: text || null, rejected: false };
  await prisma.review.upsert({
    where: { userId_storyId: { userId: me.id, storyId } },
    create: { userId: me.id, storyId, ...data },
    update: data,
  });
  await recount(storyId);
  revalidatePath("/", "layout"); // điểm trung bình hiện trên thẻ truyện ở mọi trang
  return { ok: "Đã lưu đánh giá. Cảm ơn bạn!" };
}

export type Votes = {
  me: number | null; // id người đang đăng nhập, để ẩn nút trên đánh giá của chính mình
  likes: Record<number, number>; // authorId -> số like
  mine: Record<number, boolean>; // authorId -> mình đã like (true) hay dislike (false)
};

/** Like và phiếu của mình cho mọi đánh giá của truyện. Trang truyện được cache nên số like lấy tươi ở trình duyệt. */
export async function getVotes(storyId: number): Promise<Votes> {
  const me = await currentUser();
  if (!Number.isInteger(storyId)) return { me: me?.id ?? null, likes: {}, mine: {} };
  const [counts, mine] = await Promise.all([
    prisma.reviewVote.groupBy({ by: ["authorId"], where: { storyId, liked: true }, _count: true }),
    me ? prisma.reviewVote.findMany({ where: { storyId, voterId: me.id }, select: { authorId: true, liked: true } }) : [],
  ]);
  return {
    me: me?.id ?? null,
    likes: Object.fromEntries(counts.map((c) => [c.authorId, c._count])),
    mine: Object.fromEntries(mine.map((v) => [v.authorId, v.liked])),
  };
}

/** Like / dislike một đánh giá. liked = null để bỏ phiếu. Không tự chấm đánh giá của mình. Trả về số like mới. */
export async function voteReview(storyId: number, authorId: number, liked: boolean | null): Promise<{ likes: number } | { error: string }> {
  const me = await currentUser();
  if (!me) return { error: "Hãy đăng nhập để bình chọn." };
  if (!Number.isInteger(storyId) || !Number.isInteger(authorId) || (liked !== null && typeof liked !== "boolean")) return { error: "Yêu cầu không hợp lệ." };
  if (authorId === me.id) return { error: "Bạn không thể bình chọn đánh giá của chính mình." };
  const review = await prisma.review.findUnique({ where: { userId_storyId: { userId: authorId, storyId } }, select: { rejected: true } });
  if (!review || review.rejected) return { error: "Đánh giá không còn." };

  const key = { voterId_authorId_storyId: { voterId: me.id, authorId, storyId } };
  if (liked === null) await prisma.reviewVote.deleteMany({ where: { voterId: me.id, authorId, storyId } });
  else await prisma.reviewVote.upsert({ where: key, create: { voterId: me.id, authorId, storyId, liked }, update: { liked } });
  return { likes: await prisma.reviewVote.count({ where: { authorId, storyId, liked: true } }) };
}
