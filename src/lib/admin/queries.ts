import { prisma } from "@/lib/db";

export function adminListStories(q?: string) {
  return prisma.story.findMany({
    where: q ? { title: { contains: q, mode: "insensitive" } } : undefined,
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      coverUrl: true,
      featured: true,
      views: true,
      updatedAt: true,
      genres: { select: { name: true } },
      _count: { select: { chapters: true } },
    },
  });
}

export function adminGetStory(id: number) {
  return prisma.story.findUnique({
    where: { id },
    include: {
      genres: { select: { id: true } },
      chapters: { orderBy: { number: "asc" }, select: { id: true, number: true, title: true, content: true } },
    },
  });
}

export function adminGetChapter(storyId: number, id: number) {
  return prisma.chapter.findFirst({ where: { id, storyId } });
}
