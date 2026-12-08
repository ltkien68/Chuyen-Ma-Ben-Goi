"use client";

import { useEffect } from "react";
import { saveProgress } from "@/lib/auth/reading";

/** Ghi lại chương đang đọc cho người đã đăng nhập (cookie nd_on do src/lib/auth/session.ts đặt). */
export default function SaveProgress({ storyId, chapter }: { storyId: number; chapter: number }) {
  useEffect(() => {
    if (document.cookie.split("; ").includes("nd_on=1")) saveProgress(storyId, chapter).catch(() => {});
  }, [storyId, chapter]);
  return null;
}
