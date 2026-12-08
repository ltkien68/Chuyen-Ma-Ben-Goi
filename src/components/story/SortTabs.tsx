import PillTabs from "@/components/PillTabs";
import type { StorySort } from "@/lib/queries";

const TABS: [StorySort, string][] = [
  ["moi-nhat", "Mới nhất"],
  ["doc-nhieu", "Đọc nhiều"],
  ["do-dai", "Nhiều chương"],
];

export default function SortTabs({ basePath, current, q }: { basePath: string; current: StorySort; q?: string }) {
  const tabs = TABS.map(([value, label]) => ({
    value,
    label,
    href: `${basePath}?${new URLSearchParams({ ...(q ? { q } : {}), "sap-xep": value })}`,
  }));
  return <PillTabs tabs={tabs} current={current} label="Sắp xếp" />;
}
