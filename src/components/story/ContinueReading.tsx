"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getReading, type ReadingItem } from "@/lib/auth/reading";
import SectionHeading from "./SectionHeading";
import StoryCover from "./StoryCover";

/** Mục "Đang đọc dở" ở trang chủ. Trang chủ được cache chung nên danh sách lấy ở trình duyệt; chưa đăng nhập thì không hiện. */
export default function ContinueReading() {
  const [items, setItems] = useState<ReadingItem[]>([]);

  useEffect(() => {
    if (!document.cookie.split("; ").includes("nd_on=1")) return;
    let alive = true;
    getReading()
      .then((r) => alive && setItems(r))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section>
      <SectionHeading title="Đang đọc dở" note="Mở lại đúng phần bạn đọc lần trước" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((s) => (
          <Link key={s.id} href={`/truyen/${s.slug}/chuong-${s.chapter}`} className="group block">
            <div className="aspect-[3/4] overflow-hidden rounded-lg border border-tide transition-colors duration-200 group-hover:border-wisp">
              <StoryCover id={s.id} title={s.title} coverUrl={s.coverUrl} />
            </div>
            <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-snug group-hover:text-wisp">{s.title}</h3>
            <p className="mt-1 text-xs text-wisp">
              Đọc tiếp phần {s.chapter}/{s.total}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
