"use client";

import { useEffect, useState } from "react";
import ReviewForm from "@/components/review/ReviewForm";
import { saveProgress, type ReviewAsk } from "@/lib/auth/reading";
import { getMyReview, type MyReview } from "@/lib/reviews";

// Bấm "Để sau" thì không mời lại truyện đó nữa; bị từ chối ("again") thì vẫn mời một lần nữa.
const skipKey = (storyId: number) => `danh-gia-bo-qua:${storyId}`;

/** Ghi lại chương đang đọc cho người đã đăng nhập (cookie nd_on do src/lib/auth/session.ts đặt).
    Đọc đủ 20% số chương mà chưa đánh giá thì hiện lời mời đánh giá. */
export default function SaveProgress({ storyId, chapter, storyTitle }: { storyId: number; chapter: number; storyTitle: string }) {
  const [ask, setAsk] = useState<ReviewAsk>(null);
  const [form, setForm] = useState<MyReview | null | false>(false); // false = chưa mở form
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!document.cookie.split("; ").includes("nd_on=1")) return;
    saveProgress(storyId, chapter)
      .then((a) => a && localStorage.getItem(skipKey(storyId)) !== a && setAsk(a))
      .catch(() => {});
  }, [storyId, chapter]);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setAsk(null), 1500);
    return () => clearTimeout(t);
  }, [done]);

  if (!ask) return null;

  const later = () => {
    localStorage.setItem(skipKey(storyId), ask);
    setAsk(null);
  };
  const open = async () => setForm(ask === "again" ? ((await getMyReview(storyId)) ?? null) : null);

  return (
    <div
      role="dialog"
      aria-labelledby="moi-danh-gia"
      className="fixed inset-x-4 top-16 z-50 mx-auto max-w-sm rounded-xl border border-tide bg-abyss p-4 text-bone shadow-2xl shadow-black transition-[opacity,translate] duration-300 ease-out starting:-translate-y-2 starting:opacity-0"
    >
      <div className="flex items-start gap-3">
        <p id="moi-danh-gia" className="flex-1 text-sm">
          {done
            ? "Cảm ơn bạn đã đánh giá!"
            : ask === "again"
              ? "Đánh giá trước của bạn bị từ chối vì có từ không phù hợp. Bạn viết lại nhé?"
              : <>Bạn thấy <b>{storyTitle}</b> thế nào? Cho truyện vài sao nhé.</>}
        </p>
        <button type="button" onClick={later} aria-label="Tắt lời mời đánh giá" className="-m-1 rounded-md p-1 text-fog hover:bg-tide hover:text-bone">
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true"><path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="m5 5 10 10M15 5 5 15" /></svg>
        </button>
      </div>
      {!done && form === false && (
        <div className="mt-3 flex gap-2 text-sm font-medium">
          <button type="button" onClick={open} className="press flex-1 rounded-md bg-lantern px-3 py-2 text-white hover:bg-blue-500">Đánh giá ngay</button>
          <button type="button" onClick={later} className="press flex-1 rounded-md bg-tide px-3 py-2">Để sau</button>
        </div>
      )}
      {!done && form !== false && (
        <div className="mt-3">
          <ReviewForm storyId={storyId} initial={form} onSaved={() => setDone(true)} />
        </div>
      )}
    </div>
  );
}
