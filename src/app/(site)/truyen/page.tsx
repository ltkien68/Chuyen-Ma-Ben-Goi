import type { Metadata } from "next";
import SectionHeading from "@/components/story/SectionHeading";
import SortTabs from "@/components/story/SortTabs";
import StoryGrid from "@/components/story/StoryGrid";
import { listStories, type StorySort } from "@/lib/queries";

export const metadata: Metadata = { title: "Tất cả truyện" };

type Props = { searchParams: Promise<{ q?: string; "sap-xep"?: StorySort }> };

export default async function StoriesPage({ searchParams }: Props) {
  const { q, "sap-xep": sort = "moi-nhat" } = await searchParams;
  const stories = await listStories({ q: q?.trim(), sort });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <SectionHeading
        title={q ? `Kết quả cho “${q}”` : "Tất cả truyện"}
        note={`${stories.length} truyện`}
      >
        <SortTabs basePath="/truyen" current={sort} q={q} />
      </SectionHeading>
      <StoryGrid stories={stories} />
    </div>
  );
}
