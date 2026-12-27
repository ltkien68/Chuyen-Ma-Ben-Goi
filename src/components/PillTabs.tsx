"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";

export type PillTab = { value: string; label: string; href: string };

// Mỗi cạnh trái/phải của ô xanh là một lò xo: cạnh đi trước cứng hơn nên ô kéo giãn ra rồi mới thu đuôi về.
const LEAD = { stiffness: 420, damping: 30 };
const TAIL = { stiffness: 170, damping: 19 };
const STEP_MS = 4;
const MAX_FRAME_MS = 64; // tab bị ẩn rồi quay lại thì không tính bù cả quãng dài
const PADDING = 4; // khớp p-1 của khung
const SQUASH_PER_PX = 0.05; // ô càng giãn càng mỏng
const MAX_SQUASH = 4;

type Edge = { at: number; to: number; speed: number; stiffness: number; damping: number };

/** Nhóm tab dạng link, ô xanh kéo giãn sang tab mới. Link mang type "giu-trang" nên cả trang không chạy hiệu ứng chuyển. */
export default function PillTabs({ tabs, current, label }: { tabs: PillTab[]; current: string; label: string }) {
  // Đổi tab ngay khi bấm, không chờ server trả trang mới.
  const [active, setActive] = useState(current);
  const [prev, setPrev] = useState(current);
  if (current !== prev) {
    setPrev(current); // bấm Back/Forward: theo URL
    setActive(current);
  }

  const nav = useRef<HTMLElement>(null);
  const layer = useRef<HTMLSpanElement>(null);
  const moveToActive = useRef<(snap: boolean) => void>(null);

  useLayoutEffect(() => {
    const box = nav.current!;
    const left: Edge = { at: 0, to: 0, speed: 0, ...LEAD };
    const right: Edge = { at: 0, to: 0, speed: 0, ...LEAD };
    let restWidth = 0;
    let frame = 0;
    let last = 0;

    const draw = () => {
      const stretch = Math.max(0, right.at - left.at - restWidth);
      const y = PADDING + Math.min(stretch * SQUASH_PER_PX, MAX_SQUASH);
      layer.current!.style.clipPath = `inset(${y}px ${box.clientWidth - right.at}px ${y}px ${left.at}px round 6px)`;
    };

    const tick = (now: number) => {
      for (let remaining = Math.min(now - last, MAX_FRAME_MS); remaining > 0; remaining -= STEP_MS) {
        const seconds = Math.min(remaining, STEP_MS) / 1000;
        for (const edge of [left, right]) {
          edge.speed += (edge.stiffness * (edge.to - edge.at) - edge.damping * edge.speed) * seconds;
          edge.at += edge.speed * seconds;
        }
      }
      last = now;
      const moving = [left, right].some((edge) => Math.abs(edge.to - edge.at) > 0.1 || Math.abs(edge.speed) > 1);
      if (!moving) for (const edge of [left, right]) Object.assign(edge, { at: edge.to, speed: 0 });
      draw();
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    moveToActive.current = (snap) => {
      const tab = box.querySelector<HTMLElement>("[aria-current]");
      if (!tab) {
        delete box.dataset.ready;
        return;
      }
      const start = tab.offsetLeft;
      const end = start + tab.offsetWidth;
      const goingRight = start > left.to;
      restWidth = Math.max(right.to - left.to, tab.offsetWidth);
      Object.assign(left, goingRight ? TAIL : LEAD, { to: start });
      Object.assign(right, goingRight ? LEAD : TAIL, { to: end });

      if (snap || !("ready" in box.dataset) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        for (const edge of [left, right]) Object.assign(edge, { at: edge.to, speed: 0 });
        box.dataset.ready = "";
        draw();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    // Đổi cỡ (xoay máy, font tải xong) thì đặt ô vào đúng chỗ mới, không chạy hiệu ứng.
    const resize = new ResizeObserver(() => moveToActive.current!(true));
    resize.observe(box);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => moveToActive.current!(false), [active]);

  return (
    <nav ref={nav} aria-label={label} className="group/tabs relative flex rounded-lg border border-tide bg-abyss p-1 text-sm">
      {tabs.map(({ value, label, href }) => {
        const on = active === value;
        return (
          <Link
            key={value}
            href={href}
            transitionTypes={["giu-trang"]}
            scroll={false} // đổi tab thì đứng yên chỗ đang xem
            aria-current={on ? "page" : undefined}
            onClick={(e) => {
              if (on || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // mở tab mới thì giữ nguyên
              setActive(value);
            }}
            // Trước khi có JS thì tab đang chọn tự tô nền; sau đó lớp xanh bên dưới lo phần này.
            className={`rounded-md px-3 py-1.5 transition-colors duration-200 ${
              on ? "bg-lantern text-white group-data-ready/tabs:bg-transparent group-data-ready/tabs:text-fog" : "text-fog hover:text-bone"
            }`}
          >
            {label}
          </Link>
        );
      })}
      {/* Bản sao nhãn chữ trắng trên nền xanh, cắt bằng clip-path: chữ chỉ trắng đúng chỗ ô đang phủ. */}
      <span ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-lantern p-1 text-white group-data-ready/tabs:flex">
        {tabs.map(({ value, label }) => (
          <span key={value} className="px-3 py-1.5">
            {label}
          </span>
        ))}
      </span>
    </nav>
  );
}
