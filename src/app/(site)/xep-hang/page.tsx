import type { Metadata } from "next";
import Link from "next/link";
import Avatar from "@/components/auth/Avatar";
import TagBadge from "@/components/auth/TagBadge";
import SectionHeading from "@/components/story/SectionHeading";
import { topReaders } from "@/lib/ranking";

export const metadata: Metadata = { title: "Xếp hạng người đọc" };

type Props = { searchParams: Promise<{ ky?: string }> };

const TABS = [
  ["tat-ca", "Mọi lúc"],
  ["thang", "Tháng này"],
] as const;

const MEDAL = ["text-amber-300", "text-zinc-300", "text-orange-400"];

export default async function RankingPage({ searchParams }: Props) {
  const ky = (await searchParams).ky === "thang" ? "thang" : "tat-ca";
  const rows = await topReaders(ky === "thang" ? "month" : "all");

  return (
    <div className="site-container py-10 md:py-14">
      <SectionHeading title="Xếp hạng" note="Top 10 người đọc nhiều chương nhất">
        <nav aria-label="Khoảng thời gian" className="flex rounded-lg border border-tide bg-abyss p-1 text-sm">
          {TABS.map(([value, label]) => (
            <Link
              key={value}
              href={value === "thang" ? "/xep-hang?ky=thang" : "/xep-hang"}
              aria-current={ky === value ? "page" : undefined}
              className={`rounded-md px-3 py-1.5 transition-colors duration-200 ${ky === value ? "bg-lantern text-white" : "text-fog hover:text-bone"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </SectionHeading>

      {rows.length === 0 ? (
        <p className="py-16 text-center text-sm text-fog">
          {ky === "thang" ? "Tháng này chưa ai đọc chương nào." : "Chưa ai đọc chương nào."} Đăng nhập và đọc truyện để có tên ở đây.
        </p>
      ) : (
        <ol className="mx-auto max-w-2xl divide-y divide-tide rounded-xl border border-tide bg-abyss">
          {rows.map((r) => (
            <li key={r.rank} className="flex items-center gap-4 px-4 py-3">
              <span className={`w-7 shrink-0 text-center font-display text-2xl tabular-nums ${MEDAL[r.rank - 1] ?? "text-fog"}`}>{r.rank}</span>
              <Avatar name={r.name} url={r.avatar} className="size-10 text-base" />
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                <span className="truncate font-medium">{r.name}</span>
                {r.tag && <TagBadge tag={r.tag} />}
              </div>
              <span className="shrink-0 text-sm tabular-nums text-fog">
                <span className="font-semibold text-bone">{r.chapters}</span> chương
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
