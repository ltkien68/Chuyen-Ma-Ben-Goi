"use server";

import { prisma } from "@/lib/db";
import { vnDay } from "@/lib/streak";
import { currentUser } from "./session";

/** Ghi chương vừa mở. Người chưa đăng nhập thì bỏ qua. */
export async function saveProgress(storyId: number, chapter: number) {
  if (!Number.isInteger(storyId) || !Number.isInteger(chapter)) return;
  const user = await currentUser();
  if (!user) return;
  const exists = await prisma.chapter.findUnique({ where: { storyId_number: { storyId, number: chapter } }, select: { id: true } });
  if (!exists) return;
  await prisma.$transaction([
    prisma.readingProgress.upsert({
      where: { userId_storyId: { userId: user.id, storyId } },
      create: { userId: user.id, storyId, chapter },
      update: { chapter },
    }),
    // Chương đã đọc rồi thì bỏ qua: xếp hạng và tag đếm mỗi chương một lần.
    prisma.chapterRead.createMany({ data: { userId: user.id, chapterId: exists.id }, skipDuplicates: true }),
    prisma.readDay.upsert({
      where: { userId_day: { userId: user.id, day: new Date(vnDay()) } },
      create: { userId: user.id, day: new Date(vnDay()) },
      update: { chapters: { increment: 1 } },
    }),
  ]);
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
