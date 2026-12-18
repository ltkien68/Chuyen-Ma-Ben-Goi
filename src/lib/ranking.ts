import { Prisma } from "@/generated/prisma/client";
import { prisma } from "./db";
import { badgeOf, levelOf, shownLevel, tagNames, type Badge } from "./tags";
import { addDays, currentStreak, vnDay, type Streak } from "./streak";

export type GenreTag = { genreId: number; genre: string; names: string[]; read: number; level: number };

/** Số chương (khác nhau) mỗi người đã đọc ở từng thể loại, khóa là "userId:genreId". */
async function readByGenre(userIds: number[]) {
  if (userIds.length === 0) return new Map<string, number>();
  const rows = await prisma.$queryRaw<{ userId: number; genreId: number; n: number }[]>`
    SELECT "userId", "genreId", COUNT(*)::int AS n
    FROM "GenreRead"
    WHERE "userId" IN (${Prisma.join(userIds)})
    GROUP BY "userId", "genreId"`;
  return new Map(rows.map((r) => [`${r.userId}:${r.genreId}`, r.n]));
}

/** Tiến độ danh hiệu của một người: mọi thể loại, kèm số chương đã đọc và mốc đã đạt. */
export async function userTags(userId: number): Promise<GenreTag[]> {
  const [genres, read] = await Promise.all([
    prisma.genre.findMany({ orderBy: { name: "asc" }, select: { id: true, slug: true, name: true } }),
    readByGenre([userId]),
  ]);
  return genres.map((g) => {
    const n = read.get(`${userId}:${g.id}`) ?? 0;
    return { genreId: g.id, genre: g.name, names: tagNames(g), read: n, level: levelOf(n) };
  });
}

export type Ranked = { rank: number; name: string; avatar: string | null; tag: Badge | null; value: number };

/** Top 10 người đọc nhiều chương nhất, mọi thời gian. */
export async function topReaders(): Promise<Ranked[]> {
  const rows = await prisma.chapterRead.groupBy({
    by: ["userId"],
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
  const ids = rows.map((r) => r.userId);
  const [users, read] = await Promise.all([
    prisma.user.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, avatarUrl: true, tagTier: true, tagGenre:{ select: { id: true, slug: true, name: true } } },
    }),
    readByGenre(ids),
  ]);
  const byId = new Map(users.map((u) => [u.id, u]));
  return rows.flatMap((r, i) => {
    const u = byId.get(r.userId);
    if (!u) return [];
    return [{ rank: i + 1, name: u.name, avatar: u.avatarUrl, tag: badgeIn(u, read), value: r.value }];
  });
}

type TagUser = { id: number; tagTier: number | null; tagGenre: { id: number; slug: string; name: string } | null };

/** Danh hiệu người đó đang chọn hiện (null nếu ẩn hoặc chưa đủ mốc đầu). */
function badgeIn(u: TagUser, read: Map<string, number>): Badge | null {
  const g = u.tagGenre;
  return g ? badgeOf(tagNames(g), shownLevel(levelOf(read.get(`${u.id}:${g.id}`) ?? 0), u.tagTier)) : null;
}

/** Danh hiệu đang hiện của nhiều người cùng lúc, cho bài và bình luận ở cộng đồng. */
export async function shownBadges(userIds: number[]): Promise<Map<number, Badge | null>> {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return new Map();
  const [users, read] = await Promise.all([
    prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, tagTier: true, tagGenre: { select: { id: true, slug: true, name: true } } } }),
    readByGenre(ids),
  ]);
  return new Map(users.map((u) => [u.id, badgeIn(u, read)]));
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
