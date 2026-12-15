import Link from "next/link";

// Điền link mạng xã hội vào đây; để trống thì icon hiện mờ và chưa bấm được.
const SOCIALS = [
  {
    name: "Messenger",
    href: "https://www.facebook.com/profile.php?id=61597595131294&locale=vi_VN",
    path: "M12 2C6.5 2 2 6.2 2 11.4c0 2.9 1.4 5.5 3.7 7.2V22l3.4-1.9c.9.3 1.9.4 2.9.4 5.5 0 10-4.2 10-9.3S17.5 2 12 2Zm1 12.5-2.5-2.7-4.8 2.7 5.3-5.6 2.6 2.7 4.7-2.7-5.3 5.6Z",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597595131294&locale=vi_VN",
    path: "M14 8h2V5h-2.5C11.2 5 10 6.4 10 8.6V10H8v3h2v6h3v-6h2.2l.4-3H13V8.8c0-.5.2-.8 1-.8Z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@chuyenmabengoi",
    path: "M5 5h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm5 4v6l5-3-5-3Z",
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@cihnchuyenma",
    path: "M16.5 3c.3 2.3 1.7 3.8 4 4v3a7 7 0 0 1-4-1.3V15a6 6 0 1 1-6-6c.3 0 .7 0 1 .1v3.2a3 3 0 1 0 2 2.8V3h3Z",
  },
];

const LEGAL = [
  { name: "Điều khoản", href: "/dieu-khoan" },
  { name: "Bảo mật", href: "/bao-mat" },
  { name: "Liên hệ", href: "/lien-he" },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-tide bg-abyss">
      <div className="site-container flex flex-col items-center gap-6 py-12 text-center">
        <Link href="/" className="flex flex-col items-center gap-3 font-display text-2xl leading-none text-bone">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={72} height={72} className="size-[72px] rounded-full" />
          <span>Chuyện Ma Bên Gối</span>
        </Link>
        <p className="max-w-md text-sm leading-relaxed text-fog">
          Mỗi đêm một câu chuyện để kể bên gối. Đọc chậm, tắt đèn, và đừng
          ngoảnh lại.
        </p>
        <ul className="flex gap-4">
          {SOCIALS.map((s) => (
            <li key={s.name}>
              <a
                href={s.href || undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.name}
                aria-disabled={!s.href}
                className={`grid size-12 place-items-center rounded-full border border-tide bg-ink text-fog transition-colors ${s.href ? "press hover:border-wisp hover:text-wisp" : "opacity-50"}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="currentColor"
                  fillRule="evenodd"
                  aria-hidden="true"
                >
                  <path d={s.path} />
                </svg>
              </a>
            </li>
          ))}
        </ul>
        <nav
          aria-label="Chính sách"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm uppercase tracking-wide text-fog"
        >
          {LEGAL.map((l, i) => (
            <span key={l.name} className="flex items-center gap-5">
              {i > 0 && (
                <span aria-hidden="true" className="text-tide">
                  |
                </span>
              )}
              <Link href={l.href} className="hover:text-wisp">
                {l.name}
              </Link>
            </span>
          ))}
        </nav>
        <p className="text-xs text-fog/70">
          Copyright {new Date().getFullYear()} © Chuyện Ma Bên Gối | All Rights
          Reserved
        </p>
      </div>
    </footer>
  );
}
