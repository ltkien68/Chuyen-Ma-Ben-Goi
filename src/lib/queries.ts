import { prisma } from "./db";
import { slugify } from "./slug";

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  coverUrl: true,
  views: true,
  ratingSum: true,
  ratingCount: true,
  genres: { select: { name: true, slug: true }, take: 1 },
} as const;

export type StorySort = "moi-nhat" | "doc-nhieu" | "do-dai";

/* Tìm theo tên truyện, gõ có dấu hay không dấu đều ra ("nguoi thu" khớp "Người Thứ Tư" qua slug). */
function searchWhere(q: string) {
  const slug = slugify(q);
  return {
    OR: [
      { title: { contains: q, mode: "insensitive" as const } },
      ...(slug ? [{ slug: { contains: slug } }] : []),
    ],
  };
}

/** Gợi ý khi đang gõ trong ô tìm kiếm */
export function suggestStories(q: string) {
  return prisma.story.findMany({
    where: searchWhere(q),
    orderBy: { views: "desc" },
    take: 6,
    select: { slug: true, title: true, genres: { select: { name: true }, take: 1 }, _count: { select: { chapters: true } } },
  });
}

export function getGenres() {
  return prisma.genre.findMany({ orderBy: { name: "asc" } });
}

export function getFeatured() {
  return prisma.story.findMany({
    where: { featured: true },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { ...cardSelect, summary: true, bannerUrl: true },
  });
}

export function getLatest(take = 8) {
  return prisma.story.findMany({ orderBy: { createdAt: "desc" }, take, select: cardSelect });
}

export function getHot(take = 4) {
  return prisma.story.findMany({ orderBy: { views: "desc" }, take, select: cardSelect });
}

const PER_PAGE = 16;

/** Một trang truyện, kèm tổng số truyện khớp bộ lọc. Số trang ngoài khoảng được kéo về trang gần nhất. */
export async function listStories({ sort = "moi-nhat", q, genre, page }: { sort?: StorySort; q?: string; genre?: string; page?: string }) {
  const orderBy =
    sort === "doc-nhieu"
      ? { views: "desc" as const }
      : sort === "do-dai"
        ? { chapters: { _count: "desc" as const } }
        : { createdAt: "desc" as const };
  const where = {
    ...(q ? searchWhere(q) : {}),
    ...(genre ? { genres: { some: { slug: genre } } } : {}),
  };
  const total = await prisma.story.count({ where });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const current = Math.min(pages, Math.max(1, Math.floor(Number(page)) || 1));
  const stories = await prisma.story.findMany({
    where,
    orderBy: [orderBy, { id: "desc" }], // bằng nhau thì vẫn đúng một thứ tự, không lặp truyện giữa hai trang
    skip: (current - 1) * PER_PAGE,
    take: PER_PAGE,
    select: cardSelect,
  });
  return { stories, total, page: current, pages };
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

/** Đánh giá mới nhất của một truyện (không tính đánh giá bị từ chối). */
export function getReviews(storyId: number) {
  return prisma.review.findMany({
    where: { storyId, rejected: false },
    orderBy: { updatedAt: "desc" },
    take: 20, // shortcut: chưa phân trang, thêm "Xem thêm" khi một truyện có nhiều đánh giá
    select: { userId: true, stars: true, content: true, reply: true, repliedAt: true, updatedAt: true, _count: { select: { votes: { where: { liked: true } } } }, user: { select: { name: true, avatarUrl: true } } },
  });
}
