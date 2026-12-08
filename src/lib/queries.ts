import { prisma } from "./db";

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  coverUrl: true,
  views: true,
  genres: { select: { name: true, slug: true }, take: 1 },
} as const;

export type StorySort = "moi-nhat" | "doc-nhieu" | "do-dai";

export function getGenres() {
  return prisma.genre.findMany({ orderBy: { name: "asc" } });
}

export function getFeatured() {
  return prisma.story.findMany({
    where: { featured: true },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { ...cardSelect, summary: true },
  });
}

export function getLatest(take = 8) {
  return prisma.story.findMany({ orderBy: { createdAt: "desc" }, take, select: cardSelect });
}

export function getHot(take = 4) {
  return prisma.story.findMany({ orderBy: { views: "desc" }, take, select: cardSelect });
}

export function listStories({ sort = "moi-nhat", q, genre }: { sort?: StorySort; q?: string; genre?: string }) {
  const orderBy =
    sort === "doc-nhieu"
      ? { views: "desc" as const }
      : sort === "do-dai"
        ? { chapters: { _count: "desc" as const } }
        : { createdAt: "desc" as const };
  return prisma.story.findMany({
    where: {
      ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
      ...(genre ? { genres: { some: { slug: genre } } } : {}),
    },
    orderBy,
    take: 60, // shortcut: chưa phân trang, thêm cursor khi kho truyện > 60
    select: cardSelect,
  });
}

export function getStory(slug: string) {
  return prisma.story.findUnique({
    where: { slug },
    include: {
      genres: true,
      chapters: { orderBy: { number: "asc" }, select: { number: true, title: true } },
    },
  });
}

export function getRelated(storyId: number, genreIds: number[]) {
  return prisma.story.findMany({
    where: { id: { not: storyId }, genres: { some: { id: { in: genreIds } } } },
    orderBy: { views: "desc" },
    take: 4,
    select: cardSelect,
  });
}

export async function getChapter(slug: string, number: number) {
  const story = await prisma.story.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      chapters: { orderBy: { number: "asc" }, select: { number: true, title: true } },
    },
  });
  if (!story) return null;
  const chapter = await prisma.chapter.findUnique({
    where: { storyId_number: { storyId: story.id, number } },
  });
  return chapter ? { story, chapter } : null;
}

export function addView(storyId: number) {
  return prisma.story.update({ where: { id: storyId }, data: { views: { increment: 1 } } });
}
