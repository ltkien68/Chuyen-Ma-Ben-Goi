"use server";

import { prisma } from "@/lib/db";
import { vnDay } from "@/lib/streak";
import { currentUser } from "./session";

// Đọc được ngần này phần số chương của truyện thì mời đánh giá.
const ASK_REVIEW_AT = 0.2;

/** Mời đánh giá: "new" = chưa đánh giá, "again" = đánh giá cũ bị từ chối vì từ cấm. */
export type ReviewAsk = "new" | "again" | null;

/** Ghi chương vừa mở. Người chưa đăng nhập thì bỏ qua. Trả về có nên mời đánh giá truyện không. */
export async function saveProgress(storyId: number, chapter: number): Promise<ReviewAsk> {
  if (!Number.isInteger(storyId) || !Number.isInteger(chapter)) return null;
  const user = await currentUser();
  if (!user) return null;
  const exists = await prisma.chapter.findUnique({ where: { storyId_number: { storyId, number: chapter } }, select: { id: true } });
  if (!exists) return null;
  await prisma.$transaction([
    prisma.readingProgress.upsert({
      where: { userId_storyId: { userId: user.id, storyId } },
      create: { userId: user.id, storyId, chapter },
      update: { chapter },
    }),
    // Chương đã đọc rồi thì bỏ qua: xếp hạng và tag đếm mỗi chương một lần.
    prisma.chapterRead.createMany({ data: { userId: user.id, chapterId: exists.id }, skipDuplicates: true }),
    // Tính chương cho các thể loại hiện tại của truyện (_GenreToStory: A = Genre.id, B = Story.id).
    prisma.$executeRaw`INSERT INTO "GenreRead" ("userId", "chapterId", "genreId")
      SELECT ${user.id}, ${exists.id}, gs."A" FROM "_GenreToStory" gs WHERE gs."B" = ${storyId}
      ON CONFLICT DO NOTHING`,
    prisma.readDay.upsert({
      where: { userId_day: { userId: user.id, day: new Date(vnDay()) } },
      create: { userId: user.id, day: new Date(vnDay()) },
      update: { chapters: { increment: 1 } },
    }),
  ]);

  const [review, read, total] = await Promise.all([
    prisma.review.findUnique({ where: { userId_storyId: { userId: user.id, storyId } }, select: { rejected: true } }),
    prisma.chapterRead.count({ where: { userId: user.id, chapter: { storyId } } }),
    prisma.chapter.count({ where: { storyId } }),
  ]);
  if (review) return review.rejected ? "again" : null;
  return read >= Math.max(1, Math.ceil(total * ASK_REVIEW_AT)) ? "new" : null;
}

export type ReadingItem = {
  id: number;
  slug: string;
  title: string;
  coverUrl: string | null;
  chapter: number;
  total: number;
};

/** Các truyện đang đọc dở, mới nhất trước. */
export async function getReading(): Promise<ReadingItem[]> {
  const user = await currentUser();
  if (!user) return [];
  const rows = await prisma.readingProgress.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    take: 4,
    select: {
      chapter: true,
      story: { select: { id: true, slug: true, title: true, coverUrl: true, _count: { select: { chapters: true } } } },
    },
  });
  return rows.map(({ chapter, story: { _count, ...s } }) => ({ ...s, chapter, total: _count.chapters }));
}
