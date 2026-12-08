import Link from "next/link";
import Logo from "./Logo";
import SearchSpotlight from "./SearchSpotlight";
import Flyout from "./Flyout";
import AccountMenu from "@/components/auth/AccountMenu";

type Genre = { id: number; name: string; slug: string };

/* Kiểu apple.com: từng mục trượt xuống 4px + hiện dần, mục sau trễ hơn mục trước 20ms.
   --d là độ trễ gốc (desktop 80ms, mobile 200ms) đặt ở khung chứa.
   Khi đóng: hết trễ, mục cuối tắt trước, mỗi mục tối đa 240ms. */
const item =
  "transition-[opacity,translate] duration-320 ease-apple starting:-translate-y-1 starting:opacity-0 [transition-delay:calc(var(--d)+var(--i)*20ms)] group-data-closing:-translate-y-1 group-data-closing:opacity-0 group-data-closing:delay-0 group-data-closing:[transition-duration:min(240ms,calc(160ms+(var(--n)-var(--i))*20ms))]";

function GenreList({ genres }: { genres: Genre[] }) {
  return (
    <ul className="grid gap-1 sm:grid-cols-2" style={{ "--n": genres.length } as React.CSSProperties}>
      {genres.map((g, i) => (
        <li key={g.id} className={item} style={{ "--i": i } as React.CSSProperties}>
          <Link href={`/the-loai/${g.slug}`} className="block rounded-md px-3 py-2 text-sm text-bone hover:bg-tide">
            {g.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* Màn mờ phủ trang phía sau menu đang mở (apple.com: blur 20px, hiện sau 80ms trong 320ms). Chỉ để nhìn, không chặn click. */
function Curtain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 top-14 -z-10 hidden bg-ink/50 backdrop-blur-[20px] transition-opacity delay-80 duration-320 ease-apple group-open:block starting:opacity-0 group-data-closing:opacity-0 group-data-closing:delay-0 group-data-closing:duration-240"
    />
  );
}

/* Bảng menu cuộn xuống từ mép trên (240ms), đóng thì cuộn ngược lên. Hai bên/đáy chừa 4rem cho bóng đổ. */
const panel =
  "hidden group-open:block [clip-path:inset(0_-4rem_-4rem)] transition-[clip-path] duration-240 ease-apple starting:[clip-path:inset(0_-4rem_100%)] group-data-closing:[clip-path:inset(0_-4rem_100%)]";

const navItem = "rounded-md px-3 py-1.5 text-bone/85 transition-colors hover:bg-tide hover:text-wisp";

export default function Header({ genres }: { genres: Genre[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-tide bg-abyss">
      {/* Không dùng backdrop-blur ở header: nó làm lớp màn `fixed` bên dưới bị giới hạn trong header. */}
      {/* lg: 3 cột (logo | nav | tìm kiếm), 2 cột ngoài bằng nhau nên nav luôn ở chính giữa */}
      <div className="site-container flex h-14 items-center justify-between gap-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Logo className="justify-self-start" />

        {/* Desktop nav. Bảng menu ẩn bằng `hidden` (không phải cách <details> tự ẩn) để @starting-style chạy được khi mở. */}
        <nav className="hidden items-center gap-1 text-sm font-medium lg:flex">
          <Flyout className="group relative">
            <summary className={`${navItem} flex cursor-pointer list-none items-center gap-1 group-open:bg-tide group-open:text-wisp`}>
              Thể loại
              <svg viewBox="0 0 20 20" className="size-3.5 transition-transform duration-200 ease-out group-open:rotate-180 group-data-closing:rotate-0" aria-hidden="true">
                <path fill="currentColor" d="M5.5 7.5 10 12l4.5-4.5z" />
              </svg>
            </summary>
            <Curtain />
            <div className={`${panel} absolute left-1/2 top-11 w-96 -translate-x-1/2 [--d:80ms] rounded-lg border border-tide bg-abyss p-2 shadow-2xl shadow-black`}>
              <GenreList genres={genres} />
            </div>
          </Flyout>
          <Link href="/truyen?sap-xep=doc-nhieu" className={navItem}>Truyện hay</Link>
          <Link href="/truyen" className={navItem}>Tất cả truyện</Link>
          <Link href="/xep-hang" className={navItem}>Xếp hạng</Link>
        </nav>

        <div className="hidden items-center gap-2 justify-self-end lg:flex">
          <SearchSpotlight compact />
          <AccountMenu />
        </div>

        {/* Mobile menu */}
        <Flyout className="group lg:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md hover:bg-tide" aria-label="Mở menu">
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </summary>
          <Curtain />
          <div className={`${panel} absolute inset-x-0 top-14 [--d:200ms] max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-tide bg-abyss p-4`}>
            <SearchSpotlight />
            <div className="mt-4 flex gap-2 text-sm font-medium">
              <Link href="/truyen?sap-xep=doc-nhieu" className="flex-1 whitespace-nowrap rounded-md bg-tide px-2 py-2.5 text-center">Truyện hay</Link>
              <Link href="/truyen" className="flex-1 whitespace-nowrap rounded-md bg-tide px-2 py-2.5 text-center">Tất cả truyện</Link>
              <Link href="/xep-hang" className="flex-1 whitespace-nowrap rounded-md bg-tide px-2 py-2.5 text-center">Xếp hạng</Link>
            </div>
            <p className="mb-1 mt-5 px-3 text-xs text-fog">Thể loại</p>
            <GenreList genres={genres} />
            <AccountMenu inline className="mt-5 border-t border-tide pt-4" />
          </div>
        </Flyout>
      </div>
    </header>
  );
}
