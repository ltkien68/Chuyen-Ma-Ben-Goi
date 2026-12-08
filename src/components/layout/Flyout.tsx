"use client";

import { useEffect, useRef } from "react";

// Bằng thời gian khép bảng menu (clip-path 240ms) trong Header.
const CLOSE_MS = 240;

/* <details> đóng là biến mất ngay. Component này giữ nó mở thêm 240ms với data-closing
   để CSS chạy hiệu ứng đóng (kiểu apple.com), rồi mới đóng thật.
   Đóng khi: bấm lại nút, bấm ra ngoài menu, hoặc bấm một link trong menu. */
export default function Flyout({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  function close() {
    const d = ref.current;
    if (!d?.open || d.dataset.closing !== undefined) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      d.open = false;
      return;
    }
    d.dataset.closing = "";
    setTimeout(() => {
      d.open = false;
      delete d.dataset.closing;
    }, CLOSE_MS);
  }

  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function onClick(e: React.MouseEvent) {
    const d = ref.current;
    if (!d?.open) return;
    const target = e.target as Element;
    if (target.closest("summary")?.parentElement === d) {
      e.preventDefault(); // tự đóng có hiệu ứng thay cho <details>
      close();
    } else if (target.closest("a")) {
      close(); // vẫn chuyển trang bình thường, menu khép lại song song
    }
  }

  return (
    <details ref={ref} className={className} onClick={onClick}>
      {children}
    </details>
  );
}
