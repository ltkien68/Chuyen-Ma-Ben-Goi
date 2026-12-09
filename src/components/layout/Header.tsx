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
      className="pointer-events-none fixed inset-x-0 bottom-0 top-12 -z-10 hidden bg-ink/50 backdrop-blur-[20px] transition-opacity delay-80 duration-320 ease-apple group-open:block starting:opacity-0 group-data-closing:opacity-0 group-data-closing:delay-0 group-data-closing:duration-240"
    />
  );
}

/* Bảng menu cuộn xuống từ mép trên (240ms), đóng thì cuộn ngược lên. Hai bên/đáy chừa 4rem cho bóng đổ. */
const panel =
  "hidden group-open:block [clip-path:inset(0_-4rem_-4rem)] transition-[clip-path] duration-240 ease-apple starting:[clip-path:inset(0_-4rem_100%)] group-data-closing:[clip-path:inset(0_-4rem_100%)]";

/* Kiểu apple.com: chữ 12px nét thường, trắng 80%, hover sáng hẳn lên; không nền ô. Đọc vẫn rõ nhờ tương phản cao và khoảng thở rộng. */
const navItem = "flex h-full items-center px-2 text-xs tracking-[-0.01em] text-bone/80 transition-colors duration-200 hover:text-bone";

/* Desktop, theo CSS thật của apple.com (globalnav):
   - Từng dòng: hiện dần + trượt xuống 4px trong 320ms, trễ = thứ tự dòng × 20ms + (cột + 1) × 80ms.
   - Khi đóng: các dòng tắt ngay trong 160ms, không trễ; bảng khép lên sau 120ms để chữ kịp tắt trước. */
const dItem =
  "opacity-0 -translate-y-1 transition-[opacity,translate] duration-160 ease-apple flyout-open:translate-y-0 flyout-open:opacity-100 flyout-open:duration-320 flyout-open:[transition-delay:calc(var(--i)*20ms+(var(--g)+1)*80ms)]";
const dPanel =
  "invisible absolute inset-x-0 top-full bg-abyss shadow-2xl shadow-black/60 [clip-path:inset(0_0_100%_0)] transition-[clip-path,visibility] delay-120 duration-240 ease-apple flyout-open:visible flyout-open:delay-0 flyout-open:[clip-path:inset(0_0_-4rem_0)]";
const v = (o: Record<string, number>) => o as React.CSSProperties;

function DesktopFlyout({ genres }: { genres: Genre[] }) {
  const more = [
    { href: "/truyen?sap-xep=doc-nhieu", label: "Truyện hay", note: "Được đọc nhiều nhất" },
    { href: "/truyen", label: "Tất cả truyện", note: "Toàn bộ kho truyện" },
    { href: "/xep-hang", label: "Xếp hạng", note: "Người đọc chăm nhất" },
  ];
  return (
    // Khối hover cao bằng cả header để rê chuột từ chữ xuống bảng không bị đứt.
    <div className="flyout flex items-center self-stretch">
      <button type="button" className={`${navItem} flyout-open:text-bone`}>Thể loại</button>
      <div
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-x-0 bottom-0 top-11 -z-10 bg-ink/50 opacity-0 backdrop-blur-[20px] transition-[opacity,visibility] duration-320 ease-apple flyout-open:visible flyout-open:opacity-100 flyout-open:delay-80"
      />
      <div className={dPanel}>
        {/* Bố cục riêng: trái là lưới thể loại dạng dòng kẻ, phải là cột "Khám phá" có dòng mô tả, ngăn bằng vạch dọc. */}
        <div className="site-container grid grid-cols-[1fr_16rem] gap-12 pb-10 pt-7">
          <div style={v({ "--g": 0 })}>
            <p className={`${dItem} mb-1 text-[11px] font-medium uppercase tracking-[0.08em] text-fog`} style={v({ "--i": 0 })}>Thể loại</p>
            <ul className="grid grid-cols-3 gap-x-8">
              {genres.map((g, i) => (
                <li key={g.id} className={dItem} style={v({ "--i": i + 1 })}>
                  <Link href={`/the-loai/${g.slug}`} className="group/row flex items-center justify-between border-b border-tide/60 py-2.5 text-[13px] text-bone/85 transition-colors duration-150 hover:text-bone">
                    {g.name}
                    {/* Mũi tên lướt vào khi rê chuột: báo dòng này bấm được mà không cần tô nền */}
                    <span aria-hidden="true" className="-translate-x-1 text-wisp opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover/row:translate-x-0 group-hover/row:opacity-100">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-l border-tide pl-8" style={v({ "--g": 1 })}>
            <p className={`${dItem} mb-1 text-[11px] font-medium uppercase tracking-[0.08em] text-fog`} style={v({ "--i": 0 })}>Khám phá</p>
            <ul>
              {more.map((m, i) => (
                <li key={m.href} className={dItem} style={v({ "--i": i + 1 })}>
                  <Link href={m.href} className="block py-2 text-[13px] text-bone/85 transition-colors duration-150 hover:text-wisp">
                    {m.label}
                    <span className="block text-xs text-fog">{m.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Header({ genres }: { genres: Genre[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-tide bg-abyss transition-[border-color] delay-360 has-[.flyout:hover]:border-transparent has-[.flyout:hover]:delay-0">
      {/* Không dùng backdrop-blur ở header: nó làm lớp màn `fixed` bên dưới bị giới hạn trong header. */}
      {/* lg: 3 cột (logo | nav | tìm kiếm), 2 cột ngoài bằng nhau nên nav luôn ở chính giữa */}
      <div className="site-container flex h-12 items-center lg:h-11 justify-between gap-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Logo className="justify-self-start" />

        {/* Desktop nav. Bảng menu ẩn bằng `hidden` (không phải cách <details> tự ẩn) để @starting-style chạy được khi mở. */}
        {/* Không đặt `relative` ở đây: bảng menu bám theo header để tràn hết bề ngang. */}
        <nav className="hidden items-stretch gap-5 self-stretch lg:flex">
          <DesktopFlyout genres={genres} />
          <Link href="/truyen?sap-xep=doc-nhieu" className={navItem}>Truyện hay</Link>
          <Link href="/truyen" className={navItem}>Tất cả truyện</Link>
          <Link href="/xep-hang" className={navItem}>Xếp hạng</Link>
          <Link href="/cong-dong" className={navItem}>Cộng đồng</Link>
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
          <div className={`${panel} absolute inset-x-0 top-12 [--d:200ms] max-h-[calc(100dvh-3rem)] overflow-y-auto border-b border-tide bg-abyss p-4`}>
            <SearchSpotlight />
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-medium">
              <Link href="/truyen?sap-xep=doc-nhieu" className="flex-1 whitespace-nowrap rounded-md bg-tide px-2 py-2.5 text-center">Truyện hay</Link>
              <Link href="/truyen" className="flex-1 whitespace-nowrap rounded-md bg-tide px-2 py-2.5 text-center">Tất cả truyện</Link>
              <Link href="/xep-hang" className="flex-1 whitespace-nowrap rounded-md bg-tide px-2 py-2.5 text-center">Xếp hạng</Link>
              <Link href="/cong-dong" className="flex-1 whitespace-nowrap rounded-md bg-tide px-2 py-2.5 text-center">Cộng đồng</Link>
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
