"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const THEMES = {
  dem: { label: "Đêm", className: "bg-ink text-bone" },
  giay: { label: "Giấy", className: "bg-[#ece4d3] text-[#2a2418]" },
} as const;
type Theme = keyof typeof THEMES;
const SIZES = [16, 18, 20, 22, 24];

/* Watermark chéo trong khung nội dung truyện: ô SVG lặp lại (2 cột vừa khít khung 36rem), không cản chạm, cuộn. */
const WATERMARK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="288" height="200"><text x="144" y="100" text-anchor="middle" transform="rotate(-18 144 100)" font-family="sans-serif" font-size="28" font-weight="800" fill="#3b82f6" fill-opacity="0.1">Chuyện Ma Bên Gối</text></svg>',
)}")`;

/* Hướng vừa bấm: 1 = chương sau, -1 = chương trước, 0 = vào thẳng. Đặt lúc bấm, chương mới đọc khi mount. */
let lastDir = 0;

/* Nội dung chương hiện vào theo hướng vừa đi (CSS .chapter-in). key theo chương nên mỗi chương mount lại. */
function ChapterBody({ size, children }: { size: number; children: React.ReactNode }) {
  const [dir] = useState(() => lastDir);
  useEffect(() => {
    lastDir = 0;
  }, []);
  // Chống bôi đen / copy nội dung chương. Chỉ cản người đọc thường: chữ vẫn nằm trong HTML cho Google đọc.
  const block = (e: React.SyntheticEvent) => e.preventDefault();
  return (
    <article
      onCopy={block}
      onCut={block}
      onContextMenu={block}
      onDragStart={block}
      className="chapter-in relative mx-auto max-w-[36rem] select-none px-5 pb-40 pt-10 font-read leading-[1.8] [-webkit-touch-callout:none]"
      style={{ fontSize: size, "--x": `${dir * 24}px` } as React.CSSProperties}
    >
      {children}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: WATERMARK }} />
    </article>
  );
}

type Props = {
  storyTitle: string;
  storyHref: string;
  chapterLabel: string;
  chapters: { number: number; title: string }[];
  current: number;
  prevHref?: string;
  nextHref?: string;
  children: React.ReactNode;
};

export default function ReaderShell({ storyTitle, storyHref, chapterLabel, chapters, current, prevHref, nextHref, children }: Props) {
  const list = useRef<HTMLDialogElement>(null);
  const openList = () => {
    setShowSettings(false);
    list.current?.showModal();
    const active = list.current?.querySelector<HTMLElement>("[aria-current]");
    active?.scrollIntoView({ block: "nearest" });
    active?.focus();
  };
  const [theme, setTheme] = useState<Theme>("dem");
  const [size, setSize] = useState(18);
  const [showSettings, setShowSettings] = useState(false);

  // Đọc cài đặt đã lưu sau khi mount để tránh lệch HTML giữa server và client.
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("reader") ?? "{}");
    if (saved.theme in THEMES) setTheme(saved.theme);
    if (SIZES.includes(saved.size)) setSize(saved.size);
  }, []);

  const save = (next: { theme?: Theme; size?: number }) => {
    const t = next.theme ?? theme;
    const s = next.size ?? size;
    setTheme(t);
    setSize(s);
    localStorage.setItem("reader", JSON.stringify({ theme: t, size: s }));
  };

  const btn = "press cursor-pointer flex flex-1 flex-col items-center gap-1 py-2 text-[11px] text-fog hover:text-bone aria-disabled:pointer-events-none aria-disabled:opacity-30";

  return (
    <div className={`min-h-dvh transition-colors ${THEMES[theme].className}`}>
      <header className="sticky top-0 z-30 border-b border-tide bg-abyss text-bone">
        <div className="mx-auto flex h-12 max-w-3xl items-center gap-3 px-4 text-sm">
          <Link href={storyHref} className="flex min-w-0 items-center gap-2 font-semibold hover:text-wisp">
            <span aria-hidden="true">‹</span>
            <span className="truncate">{storyTitle}</span>
          </Link>
          <span className="ml-auto hidden truncate text-xs text-fog sm:block">{chapterLabel}</span>
        </div>
      </header>

      <ChapterBody key={chapterLabel} size={size}>
        {children}
      </ChapterBody>

      {/* <dialog> gốc: tự giữ focus, đóng bằng Esc; bấm ra nền (target là chính dialog) cũng đóng. */}
      <dialog
        ref={list}
        aria-label="Danh sách chương"
        onClick={(e) => e.target === e.currentTarget && list.current?.close()}
        className="m-auto w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-xl border border-tide bg-abyss p-0 text-bone shadow-2xl shadow-black backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between border-b border-tide py-1 pl-4 pr-1">
          <p className="text-sm font-semibold">Danh sách chương</p>
          <button onClick={() => list.current?.close()} aria-label="Đóng" className="press cursor-pointer size-10 text-fog hover:text-bone">✕</button>
        </div>
        {/* Mỗi dòng cao 2.75rem: hiện tối đa 10 dòng, nhiều hơn thì cuộn. */}
        <ul className="max-h-[min(27.5rem,70dvh)] overflow-y-auto overscroll-contain">
          {chapters.map((c) => (
            <li key={c.number}>
              <Link
                href={`${storyHref}/chuong-${c.number}`}
                aria-current={c.number === current ? "page" : undefined}
                onClick={() => {
                  lastDir = Math.sign(c.number - current);
                  list.current?.close();
                }}
                className="flex h-11 items-center gap-2 px-4 text-sm hover:bg-tide aria-[current=page]:font-semibold aria-[current=page]:text-wisp"
              >
                <span className="shrink-0 text-fog">Phần {c.number}</span>
                <span className="truncate">{c.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </dialog>

      {showSettings && (
        <div className="fixed inset-x-4 bottom-24 z-40 mx-auto max-w-sm origin-bottom rounded-xl transition-[opacity,scale] duration-200 ease-out starting:scale-95 starting:opacity-0 border border-tide bg-abyss p-4 text-bone shadow-2xl shadow-black">
          <p className="mb-2 text-xs text-fog">Cỡ chữ</p>
          <div className="flex items-center gap-3">
            <button onClick={() => save({ size: SIZES[Math.max(0, SIZES.indexOf(size) - 1)] })} className="press size-10 rounded-md bg-tide" aria-label="Giảm cỡ chữ">A-</button>
            <span className="flex-1 text-center text-sm">{size}px</span>
            <button onClick={() => save({ size: SIZES[Math.min(SIZES.length - 1, SIZES.indexOf(size) + 1)] })} className="press size-10 rounded-md bg-tide" aria-label="Tăng cỡ chữ">A+</button>
          </div>
          <p className="mb-2 mt-4 text-xs text-fog">Nền</p>
          <div className="flex gap-2">
            {(Object.keys(THEMES) as Theme[]).map((t) => (
              <button
                key={t}
                onClick={() => save({ theme: t })}
                aria-pressed={theme === t}
                className={`press flex-1 rounded-md border py-2 text-sm ${theme === t ? "border-wisp text-wisp" : "border-tide"}`}
              >
                {THEMES[t].label}
              </button>
            ))}
          </div>
        </div>
      )}

      <nav
        aria-label="Điều hướng chương"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center rounded-2xl border border-tide bg-abyss/95 px-2 backdrop-blur"
      >
        <Link href={prevHref ?? "#"} aria-disabled={!prevHref} onClick={() => (lastDir = -1)} className={btn}>
          <span className="text-lg leading-none">‹</span>Chương trước
        </Link>
        <button onClick={openList} aria-haspopup="dialog" className={btn}>
          <span className="text-lg leading-none">≡</span>Danh sách
        </button>
        <button onClick={() => setShowSettings((v) => !v)} aria-expanded={showSettings} className={btn}>
          <span className="text-lg leading-none">Aa</span>Cài đặt
        </button>
        <Link href={nextHref ?? "#"} aria-disabled={!nextHref} onClick={() => (lastDir = 1)} className={btn}>
          <span className="text-lg leading-none">›</span>Chương sau
        </Link>
      </nav>
    </div>
  );
}
