import type { Metadata } from "next";
import Pagination from "@/components/story/Pagination";
import SectionHeading from"@/components/story/SectionHeading";
import SortTabs from "@/components/story/SortTabs";
import StoryGrid from "@/components/story/StoryGrid";
import { listStories, type StorySort } from "@/lib/queries";

export const metadata: Metadata = { title: "Tất cả truyện" };

type Props = { searchParams: Promise<{ q?: string; "sap-xep"?: StorySort; trang?: string }> };

export default async function StoriesPage({ searchParams }: Props) {
  const { q, "sap-xep": sort = "moi-nhat", trang } = await searchParams;
  const { stories, total, page, pages } = await listStories({ q: q?.trim(), sort, page: trang });

  return (
    <div className="site-container py-10 md:py-14">
      <SectionHeading
        title={q ? `Kết quả cho “${q}”` : "Tất cả truyện"}
        note={`${total} truyện`}
      >
        <SortTabs basePath="/truyen" current={sort} q={q} />
      </SectionHeading>
      <StoryGrid stories={stories} />
      <Pagination basePath="/truyen" query={{ q, "sap-xep": sort === "moi-nhat" ? undefined : sort }} page={page} pages={pages} />
    </div>
  );
}
