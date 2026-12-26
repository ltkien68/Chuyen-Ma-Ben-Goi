"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

/** Phần phụ cho chuyển trang: gỡ mờ chờ, giữ ảnh trang cũ đúng chỗ, và hiệu ứng cho nút Back/Forward (React bỏ qua ViewTransition ở đó). */
export default function BackFade() {
  const pathname = usePathname();
  // Trang mới vừa dựng xong (trước lúc trình duyệt chụp ảnh nó): gỡ lớp mờ chờ.
  useLayoutEffect(() => document.documentElement.classList.remove("bia-cho"), [pathname]);

  // Ảnh trang cũ được đặt theo vị trí trang mới (đã cuộn về đầu): nhớ độ cuộn lúc bấm để CSS kéo nó về đúng chỗ.
  useEffect(() => {
    const remember = () => document.documentElement.style.setProperty("--cuon", `${-scrollY}px`);
    addEventListener("click", remember, true);
    return () => removeEventListener("click", remember, true);
  }, []);

  useEffect(() => {
    const fade = () => {
      document.documentElement.classList.remove("bia-cho"); // bấm Back khi trang truyện chưa kịp mở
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
