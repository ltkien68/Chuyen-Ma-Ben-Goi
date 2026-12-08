"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import type { StorySort } from "@/lib/queries";

const TABS: [StorySort, string][] = [
  ["moi-nhat", "Mới nhất"],
  ["doc-nhieu", "Đọc nhiều"],
  ["do-dai", "Nhiều chương"],
];

// Di chuyển trên màn hình nên dùng ease-in-out; nhanh nhất ở giữa, đúng lúc ô xanh thành hình tròn.
const MORPH = { duration: 360, easing: "cubic-bezier(0.77, 0, 0.175, 1)" };

export default function SortTabs({ basePath, current, q }: { basePath: string; current: StorySort; q?: string }) {
  // Đổi tab ngay khi bấm, không chờ server trả trang mới.
  const [active, setActive] = useState(current);
  const [prev, setPrev] = useState(current);
  if (current !== prev) {
    setPrev(current); // bấm Back/Forward: theo URL
    setActive(current);
  }

  const pill = useRef<HTMLSpanElement>(null);
  const from = useRef<DOMRect | null>(null);

  /* FLIP: ô xanh nằm trong tab đang chọn. Khi đổi tab, ô mới bắt đầu ở chỗ ô cũ,
     co lại thành hình tròn ở giữa đường rồi bung ra vừa tab mới. */
  useLayoutEffect(() => {
    const p = pill.current;
    const a = from.current;
    from.current = null;
    if (!p || !a || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const b = p.getBoundingClientRect();
    const h = b.height;
    const mid = (a.left + a.width / 2 + b.left + b.width / 2) / 2 - h / 2 - b.left;
    p.animate(
      [
        { translate: `${a.left - b.left}px`, width: `${a.width}px`, borderRadius: "6px" },
        { translate: `${mid}px`, width: `${h}px`, borderRadius: `${h / 2}px` },
        { translate: "0px", width: `${b.width}px`, borderRadius: "6px" },
      ],
      MORPH,
    );
  }, [active]);

  return (
    <nav aria-label="Sắp xếp" className="flex rounded-lg border border-tide bg-abyss p-1 text-sm">
      {TABS.map(([value, label]) => {
        const params = new URLSearchParams({ ...(q ? { q } : {}), "sap-xep": value });
        const on = active === value;
        return (
          <Link
            key={value}
            href={`${basePath}?${params}`}
            transitionTypes={["giu-trang"]}
            aria-current={on ? "page" : undefined}
            onClick={(e) => {
              if (on || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // mở tab mới thì giữ nguyên
              from.current = pill.current?.getBoundingClientRect() ?? null; // đo cả khi đang chạy dở
              setActive(value);
            }}
            className={`relative isolate rounded-md px-3 py-1.5 transition-colors duration-200 ${on ? "text-white" : "text-fog hover:text-bone"}`}
          >
            {on && <span ref={pill} aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 w-full rounded-md bg-lantern" />}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
