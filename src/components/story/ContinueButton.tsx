"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getReading, type ReadingItem } from "@/lib/auth/reading";

/** Nút "Đọc tiếp" ở trang truyện: chỉ hiện khi truyện này có trong danh sách "Đang đọc dở" (cùng nguồn với trang chủ). */
export default function ContinueButton({ storyId }: { storyId: number }) {
  const [item, setItem] = useState<ReadingItem>();

  useEffect(() => {
    if (!document.cookie.split("; ").includes("nd_on=1")) return;
    let alive = true;
    getReading()
      .then((r) => alive && setItem(r.find((s) => s.id === storyId)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [storyId]);

  if (!item) return null;

  return (
    <Link
      href={`/truyen/${item.slug}/chuong-${item.chapter}`}
      className="press inline-block rounded-md border border-lantern px-6 py-3 font-semibold text-lantern transition-colors hover:border-blue-500 hover:text-blue-500 motion-safe:animate-fade-late"
    >
      Đọc tiếp phần {item.chapter}/{item.total}
    </Link>
  );
}
