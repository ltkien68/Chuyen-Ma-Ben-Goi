"use client";

import { useEffect, useRef } from "react";
import Fire from "@/components/Fire";
import { addDays, currentStreak, longestStreak, vnDay } from "@/lib/streak";

const WEEKS = 53;
// Đậm dần theo số lần mở chương trong ngày.
const LEVELS = ["bg-tide/70", "bg-orange-900", "bg-orange-700", "bg-orange-500", "bg-orange-300"];
const level = (n: number) => (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4);
const fmt = (d: string) => d.split("-").reverse().join("/");

/** Bảng năm kiểu GitHub: mỗi cột một tuần (thứ Hai ở trên), mỗi ô một ngày. */
export default function StreakCalendar({ days, className = "" }: { days: { day: string; chapters: number }[]; className?: string }) {
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroll.current) scroll.current.scrollLeft = scroll.current.scrollWidth; // màn hẹp: thấy tuần gần nhất trước
  }, []);

  const today = vnDay();
  const count = new Map(days.map((d) => [d.day, d.chapters]));
  const set = new Set(count.keys());
  const start = addDays(today, -((WEEKS - 1) * 7 + ((new Date(today).getUTCDay() + 6) % 7)));
  const inYear = days.filter((d) => d.day >= start).length;

  const cells: React.ReactNode[] = [];
  for (let d = start; d <= today; d = addDays(d, 1)) {
    if (d === start || new Date(d).getUTCDay() === 1) {
      const date = new Date(d).getUTCDate();
      cells.push(
        <span key={`m${d}`} className="h-4 w-0 whitespace-nowrap text-[10px] leading-none text-fog">
          {date <= 7 ? `T${Number(d.slice(5, 7))}` : ""}
        </span>,
      );
    }
    const n = count.get(d) ?? 0;
    cells.push(<span key={d} title={`${fmt(d)}: ${n ? `${n} lần mở chương` : "không đọc"}`} className={`aspect-square rounded-[2px] ${LEVELS[level(n)]}`} />);
  }

  const now = currentStreak(set, today);
  return (
    <section className={className} aria-labelledby="chuoi-ngay-doc">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 id="chuoi-ngay-doc" className="font-semibold">Chuỗi ngày đọc</h2>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fog">
          <span className="inline-flex items-center gap-1">
            <Fire lit={set.has(today)} className="size-4" />
            Hiện tại <b className="text-bone tabular-nums">{now}</b> ngày
          </span>
          <span>Dài nhất <b className="text-bone tabular-nums">{longestStreak(set)}</b> ngày</span>
        </p>
      </div>
      <div ref={scroll} className="overflow-x-auto pb-1">
        <div
          role="img"
          aria-label={`Đã đọc ${inYear} ngày trong một năm qua`}
          className="grid w-[calc(100%-0.75rem)] min-w-[420px] grid-flow-col auto-cols-fr grid-rows-[auto_repeat(7,auto)] gap-[3px]"
        >
          {cells}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-fog">
        <span>{inYear} ngày có đọc trong một năm qua</span>
        <span className="flex items-center gap-1" aria-hidden="true">
          Ít {LEVELS.map((c) => <span key={c} className={`size-2.5 rounded-[2px] ${c}`} />)} Nhiều
        </span>
      </div>
    </section>
  );
}
