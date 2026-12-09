"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";

/* Máy đã bật "không đếm" (ở trang Thống kê quản trị) dùng chung khóa va-disable của Vercel Analytics,
   nên cả thống kê riêng lẫn Vercel đều bỏ qua máy đó. */
export const SKIP_KEY = "va-disable";
// Chạy dev (localhost) cũng không đếm: dev dùng chung database với bản thật.
const skip = (path: string) => process.env.NODE_ENV !== "production" || path.startsWith("/quan-tri") || localStorage.getItem(SKIP_KEY) === "true";

export default function Track() {
  const path = usePathname();
  useEffect(() => {
    if (skip(path)) return;
    fetch("/api/luot-xem", { method: "POST", body: JSON.stringify({ path }), keepalive: true }).catch(() => {});
  }, [path]);
  return <Analytics beforeSend={(e) => (skip(new URL(e.url).pathname) ? null : e)} />;
}
