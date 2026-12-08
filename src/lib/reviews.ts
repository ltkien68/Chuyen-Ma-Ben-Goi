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
