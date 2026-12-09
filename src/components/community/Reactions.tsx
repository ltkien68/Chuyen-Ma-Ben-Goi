"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { REACTION_COLOR, REACTIONS, THUMB_PATH, type ReactionType } from "@/lib/reactions";

const HOLD_MS = 450; // giữ lâu chừng này thì mở bảng chọn cảm xúc

const Thumb = ({ filled }: { filled: boolean }) => (
  <svg viewBox="0 0 24 24" className="size-[18px]" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d={THUMB_PATH} />
  </svg>
);

/** Kiểu Facebook: bấm = thích (hoặc bỏ cảm xúc đang có), nhấn giữ = chọn cảm xúc khác, bấm số bên cạnh = xem số lượng từng loại. */
export default function Reactions({ counts, mine, loggedIn, onPick }: {
  counts: Partial<Record<ReactionType, number>>;
  mine: ReactionType | null;
  loggedIn: boolean;
  onPick: (t: ReactionType) => void;
}) {
  const [picker, setPicker] = useState(false);
  const [stats, setStats] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const held = useRef(false); // vừa nhấn giữ xong: bỏ qua cú click kèm theo
  const viaKey = useRef(false);
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!picker && !stats) return;
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && (setPicker(false), setStats(false));
    const key = (e: KeyboardEvent) => e.key === "Escape" && (setPicker(false), setStats(false));
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [picker, stats]);

  useEffect(() => {
    if (picker && viaKey.current) first.current?.focus();
  }, [picker]);

  const list = REACTIONS.map((r) => ({ ...r, n: counts[r.type] ?? 0 })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n);
  const total = list.reduce((s, r) => s + r.n, 0);
  const cur = REACTIONS.find((r) => r.type === mine);

  const likeCls = `press inline-flex h-8 select-none items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors [-webkit-touch-callout:none] ${cur ? `${REACTION_COLOR[cur.type]} bg-lantern/10` : "text-fog hover:bg-tide hover:text-bone"}`;
  const likeBody = cur ? (
    cur.type === "LIKE" ? <Thumb filled /> : <span className="text-base leading-none" aria-hidden="true">{cur.emoji}</span>
  ) : (
    <Thumb filled={false} />
  );

  return (
    <div ref={root} className="relative flex items-center gap-0.5">
      {loggedIn ? (
        <button
          type="button"
          aria-pressed={mine !== null}
          aria-haspopup="menu"
          aria-label={cur ? `${cur.label} (bấm để bỏ, giữ để đổi cảm xúc)` : "Thích (giữ để chọn cảm xúc khác)"}
          className={likeCls}
          onPointerDown={() => {
            held.current = false;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => {
              held.current = true;
              viaKey.current = false;
              setStats(false);
              setPicker(true);
            }, HOLD_MS);
          }}
          onPointerUp={() => clearTimeout(timer.current)}
          onPointerLeave={() => clearTimeout(timer.current)}
          onPointerCancel={() => clearTimeout(timer.current)}
          onContextMenu={(e) => e.preventDefault()} // chạm giữ trên điện thoại không bật menu của trình duyệt
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              viaKey.current = true;
              setPicker(true);
            }
          }}
          onClick={() => {
            if (held.current) return void (held.current = false);
            setPicker(false);
            onPick(mine ?? "LIKE");
          }}
        >
          {likeBody}
          {cur ? cur.label : "Thích"}
        </button>
      ) : (
        <Link href="/dang-nhap" title="Đăng nhập để thả cảm xúc" className={likeCls}>
          <Thumb filled={false} />
          Thích
        </Link>
      )}

      {total > 0 && (
        <button type="button" aria-expanded={stats} aria-label={`Xem số lượng cảm xúc, tổng ${total}`} onClick={() => { setPicker(false); setStats((s) => !s); }}
          className="press inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-xs text-fog hover:bg-tide hover:text-bone">
          <span className="flex -space-x-1" aria-hidden="true">
            {list.slice(0, 3).map((r) => (
              <span key={r.type} className="grid size-5 place-items-center rounded-full bg-abyss text-sm leading-none ring-2 ring-ink">{r.emoji}</span>
            ))}
          </span>
          <span className="tabular-nums">{total}</span>
        </button>
      )}

      {picker && (
        <div role="menu" aria-label="Chọn cảm xúc" className="absolute bottom-full left-0 z-20 mb-2 flex gap-0.5 rounded-full border border-tide bg-abyss p-1.5 shadow-xl shadow-black/60 transition-[opacity,translate] duration-150 ease-out starting:translate-y-2 starting:opacity-0">
          {REACTIONS.map((r, i) => (
            <button
              key={r.type}
              ref={i === 0 ? first : undefined}
              type="button"
              role="menuitem"
              aria-label={r.label}
              title={r.label}
              onClick={() => { setPicker(false); onPick(r.type); }}
              className={`press grid size-10 place-items-center rounded-full text-2xl transition-transform duration-150 hover:-translate-y-1 hover:scale-125 focus-visible:-translate-y-1 focus-visible:scale-125 ${mine === r.type ? "bg-lantern/20" : ""}`}
            >
              {r.emoji}
            </button>
          ))}
        </div>
      )}

      {stats && (
        <div role="dialog" aria-label="Số lượng cảm xúc" className="absolute bottom-full left-0 z-20 mb-2 min-w-44 rounded-lg border border-tide bg-abyss p-2 shadow-xl shadow-black/60 transition-[opacity,translate] duration-150 ease-out starting:translate-y-1 starting:opacity-0">
          <p className="px-2 pb-1 text-xs text-fog">Tất cả · {total}</p>
          <ul>
            {list.map((r) => (
              <li key={r.type} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm">
                <span className="text-lg leading-none" aria-hidden="true">{r.emoji}</span>
                <span className="flex-1">{r.label}</span>
                <span className="tabular-nums text-fog">{r.n}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
