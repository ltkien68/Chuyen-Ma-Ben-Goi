"use client";

import { ViewTransition } from "react";

/** Ảnh bìa bay giữa thẻ và trang truyện. Chỉ khi thật sự ghép được cặp mới bật mờ nền (class bia-bay, xem globals.css). */
export default function BiaBay({ name, children }: { name?: string; children: React.ReactNode }) {
  return (
    <ViewTransition
      name={name}
      share="bia"
      default="none"
      onShare={() => {
        document.documentElement.classList.add("bia-bay");
        return () => document.documentElement.classList.remove("bia-bay");
      }}
    >
      {children}
    </ViewTransition>
  );
}
