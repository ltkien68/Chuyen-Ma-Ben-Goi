"use client";

import Link from "next/link";
import { useState } from "react";
import { STAR } from "@/components/review/Stars";
import { avgStars } from "@/lib/stars";
import BiaBay from "./BiaBay";
import StoryCover from "./StoryCover";
import type { StoryCardData } from "./types";

// Thẻ vừa bấm, nhớ qua lần chuyển trang để lúc về bìa bay ngược lại đúng thẻ đó.
let lastOpened = "";

export default function StoryCard({ story, rank }: { story: StoryCardData; rank?: number }) {
  const genre = story.genres[0];
  // Chỉ đặt tên cho thẻ vừa bấm: một truyện có thể nằm ở hai lưới, trùng tên thì trình duyệt bỏ cả hiệu ứng.
  const key = `${rank ? "hang" : "luoi"}-${story.id}`;
  const [opening, setOpening] = useState(() => lastOpened === key);
  return (
    // `reveal` (hiện khi cuộn) nằm ở Link; hiệu ứng hover nằm ở khối trong để hai animation không đè `scale` của nhau.
    <Link href={`/truyen/${story.slug}`} onNavigate={() => { lastOpened = key; setOpening(true); document.documentElement.classList.add("bia-cho"); }} className="reveal group block h-full rounded-[18px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wisp">
      {/* Thẻ kiểu apple.com/store: hover phóng 1.01 + bóng đậm hơn, 300ms; bấm thì nhún nhẹ. Bóng đậm hơn bản gốc vì nền tối. */}
      <div className="relative flex h-full flex-col overflow-hidden rounded-[18px] bg-abyss ring-1 ring-tide/70 shadow-[2px_4px_12px_rgb(0_0_0/0.45)] transition-[scale,box-shadow] duration-300 ease-card group-hover:scale-[1.01] group-hover:shadow-[2px_4px_16px_rgb(0_0_0/0.8)] group-active:scale-[0.99] group-active:duration-150">
        <BiaBay name={opening ? `bia-${story.id}` : undefined}>
          <div className="aspect-[3/4] overflow-hidden">
            <StoryCover id={story.id} title={story.title} coverUrl={story.coverUrl} />
          </div>
        </BiaBay>
        <div className="flex flex-1 items-baseline gap-3 p-3 sm:pr-11 md:p-4 md:pr-12">
          {rank && <span className="font-display text-5xl leading-[0.8] text-wisp">{rank}</span>}
          <div className="min-w-0">
            <h3 className={`line-clamp-2 font-semibold group-hover:text-wisp ${rank ? "text-lg leading-tight md:text-xl" : "text-sm leading-snug"}`}>{story.title}</h3>
            {genre && !rank && <p className="mt-1 text-xs text-fog">{genre.name}</p>}
            <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs tabular-nums text-fog">
              <span className="inline-flex items-center gap-1" title="Lượt đọc">
                <svg viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                {story.views.toLocaleString("vi-VN")}
                <span className="sr-only">lượt đọc</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-amber-400" aria-hidden="true">
                  <path fill="currentColor" d={STAR} />
                </svg>
                <span className="sr-only">Trung bình</span>
                <span className="font-medium text-bone">{avgStars(story.ratingSum, story.ratingCount)}</span>
                <span>({story.ratingCount}<span className="sr-only"> lượt đánh giá</span>)</span>
              </span>
            </p>
          </div>
        </div>
        <span aria-hidden="true" className="absolute bottom-3 right-3 hidden size-7 sm:flex items-center justify-center rounded-full bg-tide text-bone transition-colors duration-300 ease-card group-hover:bg-lantern md:bottom-4 md:right-4">
          <svg viewBox="0 0 20 20" className="size-3.5"><path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="m8 5 5 5-5 5" /></svg>
        </span>
      </div>
    </Link>
  );
}
