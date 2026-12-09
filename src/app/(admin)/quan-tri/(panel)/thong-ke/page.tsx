import SkipThisDevice from "@/components/admin/SkipThisDevice";
import { hint } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";
import { addDays, vnDay } from "@/lib/streak";

const DAYS = 30;
type Row = { day: Date; visitors: number; views: number };

const fmt = (n: number) => n.toLocaleString("vi-VN");
const safeDecode = (p: string) => { try { return decodeURI(p); } catch { return p; } };
const dm = (d: string) => `${d.slice(8)}/${d.slice(5, 7)}`;

export default async function AdminStatsPage() {
  await requireAdmin();
  const today = vnDay();
  const from = new Date(addDays(today, -(DAYS - 1)));
  const week = new Date(addDays(today, -6));

  const [daily, [totals], top] = await Promise.all([
    prisma.$queryRaw<Row[]>`
      select day, count(distinct visitor)::int as visitors, sum(views)::int as views
      from "Visit" where day >= ${from} group by day`,
    prisma.$queryRaw<{ v30: number; v7: number; p30: number }[]>`
      select count(distinct visitor)::int as v30,
             count(distinct visitor) filter (where day >= ${week})::int as v7,
             coalesce(sum(views), 0)::int as p30
      from "Visit" where day >= ${from}`,
    prisma.$queryRaw<{ path: string; visitors: number; views: number }[]>`
      select path, count(distinct visitor)::int as visitors, sum(views)::int as views
      from "Visit" where day >= ${from} group by path order by views desc limit 10`,
  ]);

  // Đủ 30 ngày, ngày không có ai vào thì là 0.
  const byDay = new Map(daily.map((r) => [r.day.toISOString().slice(0, 10), r]));
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = addDays(today, i - (DAYS - 1));
    return { d, visitors: byDay.get(d)?.visitors ?? 0, views: byDay.get(d)?.views ?? 0 };
  });
  const max = Math.max(1, ...days.map((x) => x.views));
  const todayRow = days[DAYS - 1];

  const cards = [
    { label: "Hôm nay", value: todayRow.visitors, sub: `${fmt(todayRow.views)} lượt xem` },
    { label: "7 ngày", value: totals.v7, sub: "người truy cập" },
    { label: "30 ngày", value: totals.v30, sub: `${fmt(totals.p30)} lượt xem` },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold">Thống kê truy cập</h1>
        <p className="mt-1 text-sm text-fog">
          Người truy cập = số trình duyệt khác nhau (theo cookie). Không tính quản trị viên đang đăng nhập, bot, và trình duyệt đã tắt đếm.
        </p>
        <div className="mt-4"><SkipThisDevice /></div>
      </div>

      <dl className="grid gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-tide bg-abyss p-4">
            <dt className="text-xs text-fog">{c.label}</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums">{fmt(c.value)}</dd>
            <dd className="mt-0.5 text-xs text-fog">{c.sub}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-lg border border-tide bg-abyss p-4 md:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold">30 ngày gần nhất</h2>
          <p className="flex gap-4 text-xs text-fog">
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-wisp" />Người truy cập</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-tide" />Lượt xem</span>
          </p>
        </div>
        {/* Mỗi ngày một cột: cột nhạt là lượt xem, cột sáng phủ lên là số người. Rê chuột để xem số. */}
        <div className="mt-6 flex h-48 items-end gap-[3px]" aria-hidden="true">
          {days.map((x) => (
            <div key={x.d} className="group relative flex h-full flex-1 items-end" title={`${dm(x.d)}: ${x.visitors} người, ${x.views} lượt xem`}>
              <div className="relative w-full rounded-t-[2px] bg-tide" style={{ height: `${(x.views / max) * 100}%` }}>
                <div className="absolute inset-x-0 bottom-0 rounded-t-[2px] bg-wisp group-hover:bg-bone" style={{ height: x.views ? `${(x.visitors / x.views) * 100}%` : 0 }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-[3px] text-[10px] text-fog" aria-hidden="true">
          {days.map((x, i) => (
            <span key={x.d} className="flex-1 text-center">{i % 5 === 4 || i === DAYS - 1 ? dm(x.d) : ""}</span>
          ))}
        </div>
        <table className="sr-only">
          <caption>Người truy cập và lượt xem theo ngày</caption>
          <tbody>
            {days.map((x) => (
              <tr key={x.d}><th>{dm(x.d)}</th><td>{x.visitors} người</td><td>{x.views} lượt xem</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Trang được xem nhiều (30 ngày)</h2>
        {top.length === 0 ? (
          <p className={hint}>Chưa có dữ liệu.</p>
        ) : (
          <ol className="space-y-2">
            {top.map((t) => (
              <li key={t.path} className="relative overflow-hidden rounded-md border border-tide px-3 py-2 text-sm">
                <span className="absolute inset-y-0 left-0 bg-tide/70" style={{ width: `${(t.views / top[0].views) * 100}%` }} aria-hidden="true" />
                <span className="relative flex justify-between gap-4">
                  <a href={t.path} target="_blank" className="truncate hover:text-wisp">{safeDecode(t.path)}</a>
                  <span className="shrink-0 tabular-nums text-fog">{fmt(t.views)} lượt · {fmt(t.visitors)} người</span>
                </span>
              </li>
            ))}
          </ol>
        )}
        <p className={hint}>Muốn xem thêm nguồn truy cập, quốc gia, thiết bị: tab Analytics trong project trên Vercel.</p>
      </section>
    </div>
  );
}
