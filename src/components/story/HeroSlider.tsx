"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import StoryCover from "./StoryCover";

const AUTOPLAY_MS = 20_000;

type Slide = { id: number; slug: string; title: string; summary: string; coverUrl: string | null; bannerUrl: string | null };

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false); // người dùng bấm nút dừng
  const [holding, setHolding] = useState(false); // đang rê chuột hoặc focus vào banner

  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const swallowClick = useRef(false); // click đến ngay sau khi nhả chuột: bỏ qua để kéo xong không mở truyện

  // Chuột kéo được như vuốt trên điện thoại (cảm ứng đã vuốt được nhờ cuộn gập sẵn của trình duyệt).
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 5) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    e.currentTarget.scrollLeft = d.left - dx;
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    const w = e.currentTarget.clientWidth;
    const dx = e.clientX - d.x;
    const from = Math.round(d.left / w);
    // kéo quá 1/5 bề ngang là sang banner kế, không thì quay lại
    const to = Math.abs(dx) > w / 5 ? from - Math.sign(dx) : from;
    swallowClick.current = true;
    setTimeout(() => (swallowClick.current = false), 0);
    setDragging(false);
    go(Math.max(0, Math.min(slides.length - 1, to)));
  };

  const go = (i: number) => {
    const el = track.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollTo({ left: i * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  // Đếm lại 20s mỗi lần đổi slide (kể cả khi người dùng tự vuốt hay bấm chấm).
  useEffect(() => {
    if (paused || holding || slides.length < 2) return;
    const t = setTimeout(() => go((active + 1) % slides.length), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [active, paused, holding, slides.length]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHolding(true)}
      onMouseLeave={() => setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={() => setHolding(false)}
    >
      <div
        ref={track}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => { if (swallowClick.current) e.preventDefault(); }}
        className={`no-scrollbar flex overflow-x-auto select-none ${dragging ? "cursor-grabbing" : "snap-x snap-mandatory sm:cursor-grab"}`}
      >
        {slides.map((s) => (
          <Link
            key={s.id}
            href={`/truyen/${s.slug}`}
            draggable={false}
            className="relative block aspect-[4/5] w-full shrink-0 snap-start sm:aspect-[16/7]"
          >
            {/* Màn rộng (16:7) dùng ảnh banner ngang nếu có; điện thoại (4:5) vẫn dùng ảnh bìa dọc. */}
            <picture className="block size-full">
              {s.bannerUrl && <source media="(min-width: 640px)" srcSet={s.bannerUrl} />}
              <StoryCover id={s.id} title={s.title} coverUrl={s.coverUrl ?? s.bannerUrl} large bare />
            </picture>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent pb-6 pt-20 md:pb-12">
              {/* Banner tràn viền, chữ vẫn thẳng hàng với nội dung trang */}
              <div className="site-container">
              <h2 className="mb-3 max-w-3xl motion-safe:animate-emerge font-display text-5xl leading-[0.95] [text-wrap:balance] md:text-7xl">{s.title}</h2>
              <p className="line-clamp-2 max-w-xl motion-safe:animate-fade-late text-sm leading-relaxed text-bone/80 md:text-base">{s.summary}</p>
              <span className="mt-4 inline-block rounded-md bg-lantern motion-safe:animate-fade-late px-5 py-2.5 text-sm font-semibold text-white">
                Đọc truyện
              </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="site-container absolute inset-x-0 top-5 flex items-center justify-end gap-2 md:top-8">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => go(i)}
              aria-label={`Xem truyện ${i + 1}: ${s.title}`}
              aria-current={i === active}
              className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out ${i === active ? "w-8 bg-wisp" : "w-3 bg-bone/30 hover:bg-bone/60"}`}
            />
          ))}
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Tiếp tục tự chuyển banner" : "Tạm dừng tự chuyển banner"}
            className="press -my-2 ml-1 grid size-8 place-items-center rounded-full text-bone/60 hover:bg-bone/10 hover:text-bone"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
              <path fill="currentColor" d={paused ? "M4 2.5v11l9-5.5z" : "M4 2.5h3v11H4zm5 0h3v11H9z"} />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
