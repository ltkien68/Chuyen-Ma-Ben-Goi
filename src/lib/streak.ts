// Không import prisma ở đây: file này dùng được cả ở client.
/* Chuỗi ngày đọc (streak): số ngày liên tiếp có mở ít nhất một chương, theo giờ Việt Nam.
   Hôm nay chưa đọc thì chuỗi tính tới hôm qua vẫn còn, qua hết hôm nay mới mất. */

const DAY = 86_400_000;

/** Ngày theo giờ Việt Nam (UTC+7), dạng "YYYY-MM-DD". */
export const vnDay = (t = new Date()) => new Date(t.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);

export function currentStreak(days: Set<string>, today = vnDay()) {
  let d = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  for (; days.has(d); d = addDays(d, -1)) n++;
  return n;
}

export function longestStreak(days: Iterable<string>) {
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  sorted.forEach((d, i) => {
    run = i > 0 && addDays(sorted[i - 1], 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export type Streak = { n: number; today: boolean };
