import Link from "next/link";
import NavLink from "./NavLink";
import Logo from "@/components/layout/Logo";
import { logout } from "@/lib/admin/actions";

const link = "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-bone/85 hover:bg-tide hover:text-wisp";

export default function AdminNav({ newReviews = 0, pendingPosts = 0 }: { newReviews?: number; pendingPosts?: number }) {
  return (
    <aside className="sticky top-0 z-30 border-b border-tide bg-abyss lg:h-dvh lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-2 px-4 py-3 lg:h-full lg:flex-col lg:items-stretch lg:gap-0 lg:py-5">
        <div className="mr-auto lg:mb-1 lg:mr-0 lg:px-3">
          <Logo />
          <p className="mt-1 hidden text-xs text-fog lg:block">Trang quản trị</p>
        </div>
        <nav className="flex gap-1 lg:mt-8 lg:flex-col">
          <Link href="/quan-tri" className={link}>
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true"><path fill="currentColor" d="M4 3h9a3 3 0 0 1 3 3v11H6a2 2 0 0 1-2-2zm2 11v1h8v-1zM6 5v7h8V6a1 1 0 0 0-1-1z" /></svg>
            Truyện
          </Link>
          <NavLink href="/quan-tri/danh-gia" className={link} kind="reviews" count={newReviews}>
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true"><path fill="currentColor" d="m10 2 2.4 5 5.4.6-4 3.7 1.1 5.4L10 14l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" /></svg>
            Đánh giá
          </NavLink>
          <NavLink href="/quan-tri/cong-dong" className={link} kind="posts" count={pendingPosts}>
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true"><path fill="currentColor" d="M3 4h14v10H9l-4 3v-3H3z" /></svg>
            Cộng đồng
          </NavLink>
          <Link href="/quan-tri/thong-ke" className={link}>
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true"><path fill="currentColor" d="M3 16h14v2H3zm1-6h3v5H4zm5-6h3v11H9zm5 3h3v8h-3z" /></svg>
            Thống kê
          </Link>
          <Link href="/" target="_blank" className={link}>
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true"><path fill="currentColor" d="M11 3h6v6h-2V6.4l-6.3 6.3-1.4-1.4L13.6 5H11zM4 5h5v2H5v8h8v-4h2v6H3V5z" /></svg>
            <span className="hidden sm:inline">Xem trang web</span>
          </Link>
        </nav>
        <form action={logout} className="lg:mt-auto">
          <button className={`${link} w-full`}>
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true"><path fill="currentColor" d="M3 3h8v2H5v10h6v2H3zm10.6 3.6L17 10l-3.4 3.4-1.4-1.4 1-1H8V9h5.2l-1-1z" /></svg>
            <span className="hidden sm:inline">Đăng xuất</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
