"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { logout } from "@/lib/auth/actions";

type User = { name: string } | null;

/* Trang được cache chung cho mọi người, nên trạng thái đăng nhập lấy ở trình duyệt sau khi trang hiện.
   Cookie nd_on chỉ báo "có phiên đăng nhập", để người chưa đăng nhập không phải gọi server. */
export default function AccountMenu({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | undefined>(undefined);
  const [pending, start] = useTransition();

  useEffect(() => {
    let alive = true;
    if (!document.cookie.split("; ").includes("nd_on=1")) {
      setUser(null);
      return;
    }
    fetch("/api/tai-khoan", { method: "POST" })
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d: { user: User }) => alive && setUser(d.user))
      .catch(() => alive && setUser(null));
    return () => {
      alive = false;
    };
  }, [pathname]);

  if (user === undefined) return <div className={`h-9 ${className}`} aria-hidden="true" />;

  if (!user)
    return (
      <Link href="/dang-nhap" className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-bone/85 hover:bg-tide hover:text-wisp ${className}`}>
        Đăng nhập
      </Link>
    );

  return (
    <div className={`flex items-center gap-2 text-sm ${className}`}>
      <span className="max-w-32 truncate text-bone" title={user.name}>{user.name}</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => { await logout(); setUser(null); })}
        className="shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-fog hover:bg-tide hover:text-wisp disabled:opacity-60"
      >
        Đăng xuất
      </button>
    </div>
  );
}
