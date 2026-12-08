import Link from "next/link";
import Stars from "@/components/review/Stars";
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
          {story.ratingCount > 0 && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-fog">
              <Stars value={avgStars(story.ratingSum, story.ratingCount)} size="size-3.5" />
              <span className="tabular-nums">
                <span className="font-medium text-bone">{avgStars(story.ratingSum, story.ratingCount)}</span> ({story.ratingCount})
              </span>
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
