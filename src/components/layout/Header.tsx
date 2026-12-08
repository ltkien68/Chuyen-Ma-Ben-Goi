import Link from "next/link";
import Logo from "./Logo";
import SearchForm from "./SearchForm";

type Genre = { id: number; name: string; slug: string };

function GenreList({ genres }: { genres: Genre[] }) {
  return (
    <ul className="grid gap-1 sm:grid-cols-2">
      {genres.map((g) => (
        <li key={g.id}>
          <Link href={`/the-loai/${g.slug}`} className="block rounded-md px-3 py-2 text-sm text-bone hover:bg-tide">
            {g.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Header({ genres }: { genres: Genre[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-tide bg-abyss/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Logo />

        {/* Desktop nav: <details> mở menu không cần JavaScript */}
        <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-1 hover:text-wisp">
              Thể loại
              <svg viewBox="0 0 20 20" className="size-4 transition group-open:rotate-180" aria-hidden="true">
                <path fill="currentColor" d="M5.5 7.5 10 12l4.5-4.5z" />
              </svg>
            </summary>
            <div className="absolute left-0 top-9 w-96 rounded-lg border border-tide bg-abyss p-2 shadow-2xl shadow-black">
              <GenreList genres={genres} />
            </div>
          </details>
          <Link href="/truyen?sap-xep=doc-nhieu" className="hover:text-wisp">Truyện hay</Link>
          <Link href="/truyen" className="hover:text-wisp">Tất cả truyện</Link>
        </nav>

        <div className="ml-auto hidden w-72 md:block">
          <SearchForm />
        </div>

        {/* Mobile menu */}
        <details className="group ml-auto md:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md hover:bg-tide" aria-label="Mở menu">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </summary>
          <div className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-tide bg-abyss p-4">
            <SearchForm />
            <div className="mt-4 flex gap-2 text-sm font-medium">
              <Link href="/truyen?sap-xep=doc-nhieu" className="flex-1 rounded-md bg-tide px-3 py-2.5 text-center">Truyện hay</Link>
              <Link href="/truyen" className="flex-1 rounded-md bg-tide px-3 py-2.5 text-center">Tất cả truyện</Link>
            </div>
            <p className="mb-1 mt-5 px-3 text-xs text-fog">Thể loại</p>
            <GenreList genres={genres} />
          </div>
        </details>
      </div>
    </header>
  );
}
