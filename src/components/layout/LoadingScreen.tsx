"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const FILL_MS = 280;
const DONE_MS = 1000; // co thanh, xoay ra dấu tích và dừng cho người xem kịp thấy
const OUT_MS = 260; // khớp animation man-tai-an trong globals.css

/** Màn tải lần mở web đầu tiên: thanh chạy, đầy, co vào giữa rồi xoay ra dấu tích.
 *  CSS tự hiện sau 150ms (mở nhanh hơn thì không thấy gì), ở đây lo phần kết khi trang tải xong. */
export default function LoadingScreen() {
  const screen = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"loading" | "full" | "done" | "out" | "gone">("loading");

  useEffect(() => {
    const element = screen.current!;
    // Chưa kịp hiện (tải nhanh, chuyển trang trong web, hoặc máy giảm chuyển động) thì bỏ luôn.
    if (getComputedStyle(element).visibility === "hidden") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- phải đo DOM thật mới biết
      setPhase("gone");
      return;
    }

    const covered = [...element.parentElement!.children].filter((child) => child !== element) as HTMLElement[];
    const setCovered = (inert: boolean) => covered.forEach((child) => (child.inert = inert));
    const timers: number[] = [];
    const later = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));

    const finish = () => {
      const fill = element.querySelector<HTMLElement>(".man-tai-thanh")!;
      // Chạy tiếp từ đúng chỗ thanh đang đứng cho tới đầy.
      fill.animate([{ transform: getComputedStyle(fill).transform }, { transform: "scaleX(1)" }], {
        duration: FILL_MS,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        fill: "forwards",
      });
      setPhase("full");
      later(FILL_MS, () => setPhase("done"));
      later(FILL_MS + DONE_MS, () => {
        setCovered(false);
        setPhase("out");
      });
      later(FILL_MS + DONE_MS + OUT_MS, () => setPhase("gone"));
    };

    setCovered(true);
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });

    return () => {
      window.removeEventListener("load", finish);
      timers.forEach(clearTimeout);
      setCovered(false);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div ref={screen} className="man-tai" data-phase={phase}>
      <p className="flex items-center gap-2 font-display text-2xl leading-none">
        {/* eslint-disable-next-line @next/next/no-img-element -- cùng ảnh với Logo ở header */}
        <img src="/logo.png" alt="" width={36} height={36} className="size-9 rounded-full" />
        Chuyện Ma Bên Gối
      </p>
      <div aria-hidden="true" className="grid h-14 w-52 place-items-center *:[grid-area:1/1]">
        <div className="man-tai-ranh h-1.5 w-full bg-tide">
          <div className="man-tai-thanh h-full origin-left bg-lantern" />
        </div>
        <div className="man-tai-tich grid size-14 place-items-center rounded-full bg-lantern text-white">
          <Check size={30} strokeWidth={3} />
        </div>
      </div>
      <p role="status" className="text-sm text-fog">
        {phase === "loading" || phase === "full" ? "Đang thắp đèn..." : "Xong rồi"}
      </p>
    </div>
  );
}
