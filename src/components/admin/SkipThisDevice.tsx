"use client";

import { useEffect, useState } from "react";
import { btnGhost } from "./ui";
import { SKIP_KEY } from "@/components/Track";

/** Bật/tắt việc đếm lượt truy cập từ trình duyệt đang dùng (lưu trong localStorage của trình duyệt này). */
export default function SkipThisDevice() {
  const [skip, setSkip] = useState<boolean | null>(null);
  useEffect(() => setSkip(localStorage.getItem(SKIP_KEY) === "true"), []);
  if (skip === null) return null;

  const toggle = () => {
    if (skip) localStorage.removeItem(SKIP_KEY);
    else localStorage.setItem(SKIP_KEY, "true");
    setSkip(!skip);
  };
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className={skip ? "text-wisp" : "text-fog"}>
        {skip ? "Trình duyệt này đang không được đếm." : "Trình duyệt này vẫn đang được đếm khi xem web mà chưa đăng nhập quản trị."}
      </span>
      <button type="button" onClick={toggle} className={btnGhost}>
        {skip ? "Đếm lại trình duyệt này" : "Không đếm trình duyệt này"}
      </button>
    </div>
  );
}
