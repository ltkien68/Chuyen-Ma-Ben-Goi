"use client";

import Form from "next/form";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Suggestion = { slug: string; title: string; genres: { name: string }[]; _count: { chapters: number } };

// Mở chậm hơn đóng: mở để người dùng thấy ô bay ra giữa, đóng thì trả lại trang ngay.
const OPEN = { duration: 420, easing: "cubic-bezier(0.77, 0, 0.175, 1)" };
const CLOSE = { duration: 280, easing: "cubic-bezier(0.77, 0, 0.175, 1)" };

const icon = (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
    <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
    <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="m20 20-4-4" />
  </svg>
);

/* Ô tìm kiếm kiểu Spotlight: bấm vào thì một lớp mờ lan ra phủ cả trang từ chỗ nút,
   ô trượt ra giữa màn hình; gõ thì gợi ý sổ xuống; bấm ra ngoài / Esc thì thu về chỗ cũ.
   compact: nút chỉ là icon kính lúp; ô nhập mở ra từ chính icon đó (icon nút Tìm của ô nằm đúng chỗ icon). */
export default function SearchSpotlight({ compact = false }: { compact?: boolean }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closing = useRef(false);
  const origin = useRef<DOMRect | null>(null); // chỗ nút lúc mở, dùng khi nút đã bị ẩn (menu mobile đóng)
  const boxW = useRef(0);
  const returnFocus = useRef(false);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Suggestion[] | null>(null);

  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function home() {
    const r = trigger.current?.getBoundingClientRect();
    return r && r.width > 0 ? r : origin.current!;
  }

  // Hình tròn tâm ở ô tìm kiếm, đủ lớn để phủ góc xa nhất của màn hình.
  function circles(r: DOMRect) {
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    return [`circle(0px at ${cx}px ${cy}px)`, `circle(${R}px at ${cx}px ${cy}px)`];
  }

  /* Gợi ý biến mất: cuộn ngược lên + mờ dần, 160ms (nhanh hơn lúc hiện 240ms), rồi mới gỡ khỏi trang. */
  function hideList() {
    const ul = list.current;
    if (!ul || reduce()) return setResults(null);
    ul.animate(
      { clipPath: ["inset(0 -4rem -4rem)", "inset(0 -4rem 100%)"], opacity: [1, 0] },
      { duration: 160, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" },
    );
    hideTimer.current = setTimeout(() => setResults(null), 160);
  }

  function showList(r: Suggestion[]) {
    clearTimeout(hideTimer.current); // gõ lại khi đang biến mất: hủy, hiện kết quả mới
    list.current?.getAnimations().forEach((a) => a.cancel());
    setResults(r);
  }

  // Ô ở chỗ nút trong header: canh mép phải trùng nút, cắt chỉ chừa phần rộng bằng nút (nút icon: chỉ còn icon Tìm).
  function atButton(r: DOMRect) {
    const b = box.current!.getBoundingClientRect();
    return {
      transform: `translate(${r.right - b.right}px, ${r.top - b.top}px)`,
      clipPath: `inset(0 0 0 ${b.width - r.width}px)`,
    };
  }
  const atCenter = { transform: "none", clipPath: "inset(0 0 0 0px)" };

  // Mở: ô bắt đầu đúng chỗ nút rồi trượt tới vị trí CSS đặt sẵn (FLIP, chỉ dùng transform).
  useLayoutEffect(() => {
    if (!open || !box.current || !veil.current) return;
    closing.current = false;
    if (reduce()) return;
    const r = origin.current!;
    const [small, big] = circles(r);
    veil.current.animate({ clipPath: [small, big] }, { ...OPEN, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    box.current.animate([atButton(r), atCenter], OPEN);
  }, [open]);

  function openIt() {
    origin.current = trigger.current!.getBoundingClientRect();
    boxW.current = compact ? Math.min(448, innerWidth - 32) : origin.current.width;
    setOpen(true);
  }

  async function close() {
    if (!open || closing.current) return;
    closing.current = true;
    if (!reduce() && box.current && veil.current) {
      const r = home();
      const [small, big] = circles(r);
      hideList(); // gợi ý thu lên trong lúc ô trượt về
      veil.current.animate({ clipPath: [big, small] }, { ...CLOSE, fill: "forwards" });
      box.current.animate([atCenter, atButton(r)], { ...CLOSE, fill: "forwards" });
      // Hẹn giờ thay vì chờ animation.finished: tab chạy nền không chạy animation nên finished không bao giờ xong.
      await new Promise((r) => setTimeout(r, CLOSE.duration));
    }
    setOpen(false);
    setQ("");
    setResults(null);
    returnFocus.current = true;
  }

  // Trả focus về nút sau khi nút đã hết `invisible` (sau lần render đóng), không đoán bằng hẹn giờ.
  useEffect(() => {
    if (!open && returnFocus.current) {
      returnFocus.current = false;
      trigger.current?.focus();
    }
  }, [open]);

  // Gợi ý: chờ ngừng gõ 150ms rồi mới hỏi server, hủy yêu cầu cũ khi gõ tiếp.
  useEffect(() => {
    const term = q.trim();
    if (!term) return hideList();
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/goi-y?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then(showList)
        .catch(() => {});
    }, 150);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={openIt}
        aria-haspopup="dialog"
        aria-label={compact ? "Tìm truyện" : undefined}
        className={`${
          compact
            ? "grid size-8 cursor-pointer place-items-center text-bone/80 transition-colors duration-200 hover:text-bone"
            : "flex h-9 w-full cursor-pointer items-center justify-between rounded-md border border-tide bg-ink pl-3 pr-2.5 text-base text-fog hover:border-wisp/60 md:text-sm"
        } ${open ? "invisible" : ""}`}
      >
        {!compact && "Tìm truyện"}
        {icon}
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Tìm truyện"
            className="fixed inset-0 z-50"
            onKeyDown={(e) => e.key === "Escape" && close()}
          >
            <div ref={veil} onPointerDown={close} className="absolute inset-0 bg-ink/70 backdrop-blur-xl" />

            {/* Cao bằng nút trong header, giữa ngang, cách trên 18% màn hình */}
            <div
              ref={box}
              className="fixed left-1/2 top-[18vh]"
              style={{ width: boxW.current, height: origin.current!.height, marginLeft: -boxW.current / 2 }}
            >
              <Form action="/truyen" role="search" onSubmit={close} className="h-full">
                <input
                  autoFocus
                  enterKeyHint="search"
                  name="q"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Tìm truyện theo tên…"
                  aria-label="Tìm truyện"
                  autoComplete="off"
                  className="size-full border-b border-bone/40 bg-transparent pl-3 pr-10 text-base text-bone placeholder:text-fog focus:border-wisp focus:outline-none md:text-sm"
                />
                <button type="submit" aria-label="Tìm" className="press absolute cursor-pointer inset-y-0 right-0 grid w-9 place-items-center text-fog hover:text-wisp">
                  {icon}
                </button>
              </Form>

              {results && (
                <ul ref={list} className="absolute left-1/2 top-full mt-3 w-[max(100%,22rem)] max-w-[calc(100vw-2rem)] -translate-x-1/2 overflow-hidden rounded-xl border border-tide bg-abyss p-1.5 shadow-2xl shadow-black [clip-path:inset(0_-4rem_-4rem)] transition-[clip-path] duration-240 ease-apple starting:[clip-path:inset(0_-4rem_100%)]">
                  {results.length === 0 && <li className="px-4 py-3 text-sm text-fog">Không có truyện nào tên như vậy.</li>}
                  {results.map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/truyen/${s.slug}`}
                        onClick={close}
                        className="flex items-baseline justify-between gap-4 rounded-lg px-4 py-2.5 hover:bg-tide focus-visible:bg-tide"
                      >
                        <span className="truncate font-medium text-bone">{s.title}</span>
                        <span className="shrink-0 text-xs text-fog">
                          {s.genres[0]?.name ? `${s.genres[0].name}, ` : ""}
                          {s._count.chapters} chương
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
