"use client";

import { useEffect } from "react";

/** React không chạy ViewTransition khi bấm Back/Forward của trình duyệt, nên tự cho nội dung hiện dần từ mờ. */
export default function BackFade() {
  useEffect(() => {
    const fade = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      document.querySelector("main")?.animate([{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0)" }], {
        duration: 320,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      });
    };
    addEventListener("popstate", fade);
    return () => removeEventListener("popstate", fade);
  }, []);
  return null;
}
