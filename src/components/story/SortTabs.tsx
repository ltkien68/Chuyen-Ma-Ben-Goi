import Link from "next/link";
import type { StorySort } from "@/lib/queries";

const TABS: [StorySort, string][] = [
  ["moi-nhat", "Mới nhất"],
  ["doc-nhieu", "Đọc nhiều"],
  ["do-dai", "Nhiều chương"],
];

export default function SortTabs({ basePath, current, q }: { basePath: string; current: StorySort; q?: string }) {
  return (
    <nav aria-label="Sắp xếp" className="flex rounded-lg border border-tide bg-abyss p-1 text-sm">
      {TABS.map(([value, label]) => {
        const params = new URLSearchParams({ ...(q ? { q } : {}), "sap-xep": value });
        return (
          <Link
            key={value}
            href={`${basePath}?${params}`}
            aria-current={current === value ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 ${current === value ? "bg-lantern text-white" : "text-fog hover:text-bone"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
