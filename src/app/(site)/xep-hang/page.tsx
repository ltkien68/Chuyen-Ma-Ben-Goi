import type { Metadata } from "next";
import { ViewTransition } from "react";
import Avatar from "@/components/auth/Avatar";
import TagBadge from "@/components/auth/TagBadge";
import { StreakCount } from "@/components/Fire";
import PillTabs from "@/components/PillTabs";
import SectionHeading from "@/components/story/SectionHeading";
import { topReaders, topStreaks } from "@/lib/ranking";

export const metadata: Metadata = { title: "Xếp hạng người đọc" };

type Props = { searchParams: Promise<{ ky?: string }> };

const TABS = [
  { value: "tat-ca", label: "Mọi lúc", href: "/xep-hang" },
  { value: "thang", label: "Tháng này", href: "/xep-hang?ky=thang" },
  { value: "chuoi", label: "Chuỗi ngày đọc", href: "/xep-hang?ky=chuoi" },
];

const NOTE = {
  "tat-ca": "Top 10 người đọc nhiều chương nhất",
  thang: "Top 10 người đọc nhiều chương nhất tháng này",
  chuoi: "Top 10 chuỗi ngày đọc liên tiếp đang giữ",
};

const EMPTY = {
  "tat-ca": "Chưa ai đọc chương nào.",
  thang: "Tháng này chưa ai đọc chương nào.",
  chuoi: "Chưa ai giữ được chuỗi ngày đọc.",
};

const MEDAL = ["text-amber-300", "text-zinc-300", "text-orange-400"];

export default async function RankingPage({ searchParams }: Props) {
  const q = (await searchParams).ky;
  const ky = q === "thang" || q === "chuoi" ? q : "tat-ca";
  const rows = ky === "chuoi" ? await topStreaks() : await topReaders(ky === "thang" ? "month" : "all");

  return (
    <div className="site-container py-10 md:py-14">
      <SectionHeading title="Xếp hạng" note={NOTE[ky]}>
        <PillTabs tabs={TABS} current={ky} label="Loại xếp hạng" />
      </SectionHeading>

      {/* Đổi tab (type "giu-trang"): cả trang đứng yên, chỉ bảng chạy hiệu ứng chuyển. */}
      <ViewTransition update={{ "giu-trang": "page", default: "none" }}>
        {/* key: hai tab cùng dữ liệu vẫn chạy hiệu ứng, để biết đã đổi tab */}
        <div key={ky}>
          {rows.length === 0 ? (
            <p className="py-16 text-center text-sm text-fog">
              {EMPTY[ky]} Đăng nhập và đọc truyện để có tên ở đây.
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
                  {ky === "chuoi" ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm text-fog">
                      <StreakCount n={r.value} lit /> ngày
                    </span>
                  ) : (
                    <span className="shrink-0 text-sm tabular-nums text-fog">
                      <span className="font-semibold text-bone">{r.value}</span> chương
                    </span>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </ViewTransition>
    </div>
  );
}
