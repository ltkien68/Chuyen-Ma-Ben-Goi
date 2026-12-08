import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SectionHeading from "@/components/story/SectionHeading";
import SortTabs from "@/components/story/SortTabs";
import StoryGrid from "@/components/story/StoryGrid";
import { prisma } from "@/lib/db";
import { listStories, type StorySort } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ "sap-xep"?: StorySort }> };

const getGenre = (slug: string) => prisma.genre.findUnique({ where: { slug } });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const genre = await getGenre((await params).slug);
  return { title: genre?.name ?? "Thể loại" };
}

export default async function GenrePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { "sap-xep": sort = "moi-nhat" } = await searchParams;
  const genre = await getGenre(slug);
  if (!genre) notFound();
  const stories = await listStories({ genre: slug, sort });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <SectionHeading title={genre.name} note={`${stories.length} truyện`}>
        <SortTabs basePath={`/the-loai/${slug}`} current={sort} />
      </SectionHeading>
      <StoryGrid stories={stories} />
    </div>
  );
}
