import { prisma } from "./db";
import { TAG_AT, tagName } from "./tags";
import { addDays, currentStreak, vnDay, type Streak } from "./streak";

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

export type Ranked = { rank: number; name: string; avatar: string | null; tag: string | null; value: number };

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
  return withUsers(rows.map((r) => ({ userId: r.userId, value: r._count._all })));
}

/** Top 10 chuỗi ngày đọc đang còn (đọc hôm nay hoặc hôm qua). Bằng nhau thì ai đăng ký trước đứng trên. */
export async function topStreaks(): Promise<Ranked[]> {
  const alive = await prisma.readDay.findMany({
    where: { day: { gte: new Date(addDays(vnDay(), -1)) } },
    distinct: ["userId"],
    select: { userId: true },
  });
  const days = await readDays(alive.map((r) => r.userId));
  const rows = [...days]
    .map(([userId, d]) => ({ userId, value: currentStreak(d) }))
    .sort((a, b) => b.value - a.value || a.userId - b.userId)
    .slice(0, 10);
  return withUsers(rows);
}

// Gắn tên, ảnh, danh hiệu cho các dòng đã xếp sẵn thứ tự.
async function withUsers(rows: { userId: number; value: number }[]): Promise<Ranked[]> {
  const users = await prisma.user.findMany({
    where: { id: { in: rows.map((r) => r.userId) } },
    select: { id: true, name: true, avatarUrl: true, tagGenre: { select: { slug: true, name: true } } },
  });
  const byId = new Map(users.map((u) => [u.id, u]));
  return rows.flatMap((r, i) => {
    const u = byId.get(r.userId);
    return u ? [{ rank: i + 1, name: u.name, avatar: u.avatarUrl, tag: u.tagGenre && tagName(u.tagGenre), value: r.value }] : [];
  });
}

// shortcut: lấy mọi ngày đọc của từng người, ổn khi mỗi người vài trăm dòng; nhiều năm dữ liệu thì chỉ lấy từ ngày gần nhất bị đứt chuỗi.
async function readDays(userIds: number[]) {
  const rows = await prisma.readDay.findMany({ where: { userId: { in: userIds } }, select: { userId: true, day: true } });
  const map = new Map<number, Set<string>>();
  for (const r of rows) {
    if (!map.has(r.userId)) map.set(r.userId, new Set());
    map.get(r.userId)!.add(r.day.toISOString().slice(0, 10));
  }
  return map;
}

/** Streak hiện tại của một người, cho header. */
export async function userStreak(userId: number): Promise<Streak> {
  const days = (await readDays([userId])).get(userId) ?? new Set();
  return { n: currentStreak(days), today: days.has(vnDay()) };
}

/** Các ngày đã đọc của một người, kèm số lần mở chương, cho bảng năm ở trang cá nhân. */
export async function userReadDays(userId: number) {
  const rows = await prisma.readDay.findMany({ where: { userId }, select: { day: true, chapters: true } });
  return rows.map((r) => ({ day: r.day.toISOString().slice(0, 10), chapters: r.chapters }));
}

export { monthStartVN as _monthStartVN }; // cho bài tự kiểm tra
