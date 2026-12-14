import Link from "next/link";
import { pageList } from "@/lib/pages";

const item = "grid h-10 min-w-10 place-items-center rounded-lg border border-tide px-3 text-sm tabular-nums";

export default function Pagination({ basePath, query, page, pages }: { basePath: string; query: Record<string, string | undefined>; page: number; pages: number }) {
  if (pages < 2) return null;
  // Giữ nguyên bộ lọc đang chọn; trang 1 thì không ghi ?trang.
  const href = (n: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) q.set(k, v);
    if (n > 1) q.set("trang", String(n));
    return q.size ? `${basePath}?${q}` : basePath;
  };
  const arrow = (n: number, text: string, name: string) =>
    n >= 1 && n <= pages ? (
      <Link href={href(n)} aria-label={name} className={`${item} press hover:bg-tide`}>{text}</Link>
    ) : (
      <span aria-hidden className={`${item} opacity-40`}>{text}</span>
    );

  return (
    <nav aria-label="Phân trang" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {arrow(page - 1, "‹", "Trang trước")}
      {pageList(page, pages).map((n, i) =>
        n === null ? (
          <span key={`gap-${i}`} className="px-1 text-fog">…</span>
        ) : n === page ? (
          <span key={n} aria-current="page" className={`${item} bg-lantern font-semibold text-white`}>{n}</span>
        ) : (
          <Link key={n} href={href(n)} className={`${item} press hover:bg-tide`}>{n}</Link>
        ),
      )}
      {arrow(page + 1, "›", "Trang sau")}
    </nav>
  );
}
