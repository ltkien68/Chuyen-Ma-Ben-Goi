import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Pagination from "@/components/story/Pagination";
import SectionHeading from"@/components/story/SectionHeading";
import SortTabs from "@/components/story/SortTabs";
import StoryGrid from "@/components/story/StoryGrid";
import { prisma } from "@/lib/db";
import { listStories, type StorySort } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ "sap-xep"?: StorySort; trang?: string }> };

const getGenre = (slug: string) => prisma.genre.findUnique({ where: { slug } });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const genre = await getGenre((await params).slug);
  return { title: genre?.name ?? "Thể loại" };
}

export default async function GenrePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { "sap-xep": sort = "moi-nhat", trang } = await searchParams;
  const genre = await getGenre(slug);
  if (!genre) notFound();
  const { stories, total, page, pages } = await listStories({ genre: slug, sort, page: trang });

  return (
    <div className="site-container py-10 md:py-14">
      <SectionHeading title={genre.name} note={`${total} truyện`}>
        <SortTabs basePath={`/the-loai/${slug}`} current={sort} />
      </SectionHeading>
      <StoryGrid stories={stories} />
      <Pagination basePath={`/the-loai/${slug}`} query={{ "sap-xep": sort === "moi-nhat" ? undefined : sort }} page={page} pages={pages} />
    </div>
  );
}
