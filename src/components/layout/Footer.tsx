import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-tide bg-abyss">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-12 text-center">
        <Logo />
        <p className="max-w-md text-sm leading-relaxed text-fog">
          Mỗi đêm một câu chuyện để kể bên gối. Đọc chậm, tắt đèn, và đừng ngoảnh lại.
        </p>
        <nav className="flex gap-6 text-sm text-fog">
          <Link href="/truyen" className="hover:text-wisp">Tất cả truyện</Link>
          <Link href="/truyen?sap-xep=doc-nhieu" className="hover:text-wisp">Truyện hay</Link>
        </nav>
        <p className="text-xs text-fog/70">© {new Date().getFullYear()} Chuyện Ma Bên Gối</p>
      </div>
    </footer>
  );
}
