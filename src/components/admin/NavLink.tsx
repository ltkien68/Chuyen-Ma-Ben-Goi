"use client";

import Link from "next/link";
import { useState } from "react";
import { markSeen } from "@/lib/admin/actions";

/** Mục menu quản trị. Có `count` thì hiện chấm đỏ; bấm vào là chấm tắt ngay và ghi nhớ đã xem. */
export default function NavLink({ href, className, kind, count = 0, children }: { href: string; className: string; kind?: "reviews" | "posts"; count?: number; children: React.ReactNode }) {
  const [seen, setSeen] = useState(false);
  const show = kind && count > 0 && !seen;
  return (
    <Link
      href={href}
      className={`${className} relative`}
      onClick={() => {
        if (!kind) return;
        setSeen(true);
        void markSeen(kind);
      }}
    >
      {children}
      {show && (
        <span aria-label={`${count} mục mới`} className="ml-auto grid min-w-5 place-items-center rounded-full bg-red-600 px-1.5 text-[11px] font-semibold leading-5 text-white max-lg:absolute max-lg:-right-0.5 max-lg:-top-0.5 max-lg:ml-0">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
