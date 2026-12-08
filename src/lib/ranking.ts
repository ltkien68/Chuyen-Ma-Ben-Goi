import { prisma } from "./db";
import { TAG_AT, tagName } from "./tags";

export type GenreTag = { genreId: number; genre: string; tag: string; read: number; unlocked: boolean };

/** Tiến độ tag của một người: mọi thể loại, kèm số chương đã đọc. */
export async function userTags(userId: number): Promise<GenreTag[]> {
  const [genres, counts] = await Promise.all([
    prisma.genre.findMany({ orderBy: { name: "asc" }, select: { id: true, slug: true, name: true } }),
    // _GenreToStory là bảng nối Prisma tự tạo: A = Genre.id, B = Story.id.
    prisma.$queryRaw<{ genreId: number; n: number }[]>`
      SELECT gs."A" AS "genreId", COUNT(*)::int AS n
      FROM "ChapterRead" cr
      JOIN "Chapter" c ON c.id = cr."chapterId"
      JOIN "_GenreToStory" gs ON gs."B" = c."storyId"
      WHERE cr."userId" = ${userId}
      GROUP BY gs."A"`,
  ]);
  const read = new Map(counts.map((c) => [c.genreId, c.n]));
  return genres.map((g) => {
    const n = read.get(g.id) ?? 0;
    return { genreId: g.id, genre: g.name, tag: tagName(g), read: n, unlocked: n >= TAG_AT };
  });
}

export type Ranked = { rank: number; name: string; avatar: string | null; tag: string | null; chapters: number };

// Đầu tháng theo giờ Việt Nam (UTC+7), đổi ra thời điểm UTC để so với readAt.
function monthStartVN(now = new Date()) {
  const vn = new Date(now.getTime() + 7 * 3600_000);
  return new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), 1) - 7 * 3600_000);
}

/** Top 10 người đọc nhiều chương nhất, mọi thời gian hoặc tháng này. */
export async function topReaders(period: "all" | "month"): Promise<Ranked[]> {
  const rows = await prisma.chapterRead.groupBy({
    by: ["userId"],
    where: period === "month" ? { readAt: { gte: monthStartVN() } } : undefined,
    _count: { _all: true },
    orderBy: [{ _count: { chapterId: "desc" } }, { userId: "asc" }],
    take: 10,
  });
  const users = await prisma.user.findMany({
    where: { id: { in: rows.map((r) => r.userId) } },
    select: { id: true, name: true, avatarUrl: true, tagGenre: { select: { slug: true, name: true } } },
  });
  const byId = new Map(users.map((u) => [u.id, u]));
  return rows.flatMap((r, i) => {
    const u = byId.get(r.userId);
    return u ? [{ rank: i + 1, name: u.name, avatar: u.avatarUrl, tag: u.tagGenre && tagName(u.tagGenre), chapters: r._count._all }] : [];
  });
}

export { monthStartVN as _monthStartVN }; // cho bài tự kiểm tra
