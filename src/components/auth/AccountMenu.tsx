"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { logout } from "@/lib/auth/actions";
import { StreakCount } from "@/components/Fire";
import type { Streak } from "@/lib/streak";
import Avatar from "./Avatar";

type User = { name: string; avatar: string | null; streak: Streak } | null;

/* Trang được cache chung cho mọi người, nên trạng thái đăng nhập lấy ở trình duyệt sau khi trang hiện.
   Cookie nd_on chỉ báo "có phiên đăng nhập", để người chưa đăng nhập không phải gọi server.
   inline: dùng trong menu mobile, hiện thẳng các nút thay vì xổ xuống. */
export default function AccountMenu({ inline = false, className = "" }: { inline?: boolean; className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | undefined>(undefined);
  const [pending, start] = useTransition();
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const again = () => setReload((n) => n + 1);
    window.addEventListener("tai-khoan", again); // trang Thông tin cá nhân báo vừa đổi tên / ảnh
    return () => window.removeEventListener("tai-khoan", again);
  }, []);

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
  }, [pathname, reload]);

  const signOut = () =>
    start(async () => {
      await logout();
      setUser(null);
      if (pathname === "/tai-khoan") router.push("/");
    });

  if (user === undefined) return <div className={`size-7 ${className}`} aria-hidden="true" />;

  if (!user && inline)
    return (
      <div className={className}>
        <Link href="/dang-nhap" className="block rounded-md bg-tide px-3 py-2.5 text-center text-sm font-medium">Đăng nhập</Link>
      </div>
    );

  if (!user)
    return (
      <Link href="/dang-nhap" className={`whitespace-nowrap px-2 py-1.5 text-xs tracking-[-0.01em] text-bone/80 transition-colors duration-200 hover:text-bone ${className}`}>
        Đăng nhập
      </Link>
    );

  const streakTitle = `Chuỗi ${user.streak.n} ngày đọc liên tiếp${user.streak.today ? "" : ". Hôm nay chưa đọc, đọc một chương để giữ chuỗi"}`;
  const streak = (
    <Link href="/tai-khoan" title={streakTitle} aria-label={streakTitle} className="rounded-md px-2 py-1 hover:bg-tide">
      <StreakCount n={user.streak.n} lit={user.streak.today} />
    </Link>
  );

  const item = "block w-full rounded-md px-3 py-2 text-left text-sm text-bone hover:bg-tide hover:text-wisp disabled:opacity-60";

  if (inline)
    return (
      <div className={className}>
        <div className="flex items-center gap-3 px-3">
          <Avatar name={user.name} url={user.avatar} />
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{user.name}</span>
          {streak}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-medium">
          <Link href="/tai-khoan" className="rounded-md bg-tide px-3 py-2.5 text-center">Thông tin cá nhân</Link>
          <button type="button" disabled={pending} onClick={signOut} className="rounded-md bg-tide px-3 py-2.5 disabled:opacity-60">Đăng xuất</button>
        </div>
      </div>
    );

  // Trỏ chuột vào (hoặc focus bằng bàn phím / chạm) thì menu xổ xuống. pt-2 là cầu nối để chuột đi xuống không bị mất hover.
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {streak}
      <div className="group relative">
        <button type="button" aria-haspopup="menu" aria-label={`Tài khoản: ${user.name}`} className="block rounded-full ring-offset-2 ring-offset-abyss hover:ring-2 hover:ring-wisp/60">
          <Avatar name={user.name} url={user.avatar} className="size-7 text-xs" />
        </button>
        <div className="invisible absolute right-0 top-full z-50 w-56 pt-2 opacity-0 transition-[opacity,translate,visibility] duration-150 ease-out -translate-y-1 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
          <div role="menu" className="rounded-lg border border-tide bg-abyss p-1.5 shadow-2xl shadow-black">
            <p className="truncate px-3 pb-2 pt-1.5 text-xs text-fog">{user.name}</p>
            <Link role="menuitem" href="/tai-khoan" onClick={(e) => e.currentTarget.blur()} className={item}>Thông tin cá nhân</Link>
            <button role="menuitem" type="button" disabled={pending} onClick={signOut} className={item}>Đăng xuất</button>
          </div>
        </div>
      </div>
    </div>
  );
}
