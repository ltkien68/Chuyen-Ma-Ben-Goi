"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import StoryCover from "./StoryCover";

type Slide = { id: number; slug: string; title: string; summary: string; coverUrl: string | null };

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const go = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={track}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-xl border border-tide"
      >
        {slides.map((s) => (
          <Link
            key={s.id}
            href={`/truyen/${s.slug}`}
            className="relative block aspect-[4/5] w-full shrink-0 snap-start sm:aspect-[16/7]"
          >
            <StoryCover id={s.id} title={s.title} coverUrl={s.coverUrl} large bare />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent p-5 pt-20 md:p-10">
              <h2 className="mb-3 max-w-3xl font-display text-5xl leading-[0.95] [text-wrap:balance] md:text-7xl">{s.title}</h2>
              <p className="line-clamp-2 max-w-xl text-sm leading-relaxed text-bone/80 md:text-base">{s.summary}</p>
              <span className="mt-4 inline-block rounded-md bg-lantern px-5 py-2.5 text-sm font-semibold text-white">
                Đọc truyện
              </span>
            </div>
          </Link>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute right-5 top-5 flex gap-2 md:right-8 md:top-8">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => go(i)}
              aria-label={`Xem truyện ${i + 1}: ${s.title}`}
              aria-current={i === active}
              className={`h-1.5 rounded-full transition-all ${i === active ? "w-8 bg-wisp" : "w-3 bg-bone/30 hover:bg-bone/60"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
