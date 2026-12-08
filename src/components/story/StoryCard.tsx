import Link from "next/link";
import { STAR } from "@/components/review/Stars";
import { avgStars } from "@/lib/stars";
import StoryCover from "./StoryCover";
import type { StoryCardData } from "./types";

export default function StoryCard({ story, rank }: { story: StoryCardData; rank?: number }) {
  const genre = story.genres[0];
  return (
    <Link href={`/truyen/${story.slug}`} className="reveal group block">
      <div className="aspect-[3/4] overflow-hidden rounded-lg border border-tide transition-colors duration-200 group-hover:border-wisp">
        <StoryCover id={story.id} title={story.title} coverUrl={story.coverUrl} />
      </div>
      <div className="mt-3 flex items-baseline gap-3">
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
    </Link>
  );
}
