import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import ReaderShell from "@/components/reader/ReaderShell";
import SaveProgress from "@/components/reader/SaveProgress";
import { addView, getChapter } from "@/lib/queries";

type Props = { params: Promise<{ slug: string; chuong: string }> };

async function load(params: Props["params"]) {
  const { slug, chuong } = await params;
  const number = Number(/^chuong-(\d+)$/.exec(chuong)?.[1]);
  return Number.isInteger(number) ? getChapter(slug, number) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  return data ? { title: `${data.chapter.title} - ${data.story.title}` } : {};
}

export default async function ChapterPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { story, chapter } = data;
  after(() => addView(story.id)); // đếm lượt đọc sau khi đã trả trang

  const idx = story.chapters.findIndex((c) => c.number === chapter.number);
  const prev = story.chapters[idx - 1];
  const next = story.chapters[idx + 1];
  const link = (n?: number) =>
    n ? `/truyen/${story.slug}/chuong-${n}` : undefined;

  return (
    <>
      <ReaderShell
        storyTitle={story.title}
        storyHref={`/truyen/${story.slug}`}
        chapterLabel={`Phần ${chapter.number}: ${chapter.title}`}
        chapters={story.chapters}
        current={chapter.number}
        prevHref={link(prev?.number)}
        nextHref={link(next?.number)}
      >
        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          {chapter.title}
        </h1>
        <p className="mb-10 mt-2 text-sm opacity-60">
          {story.title}, phần {chapter.number}/{story.chapters.length}
        </p>
        {chapter.content.split(/\n\s*\n/).map((p, i) => (
          <p key={i} className="mb-[1.2em] whitespace-pre-line">
            {p}
          </p>
        ))}
        <p className="mt-12 text-center text-sm opacity-60">
          {next ? "Hết phần này." : "Hết truyện."}
        </p>
      </ReaderShell>
      {/* Ngoài ReaderShell: vùng chương chặn bôi đen/copy, sẽ vướng ô gõ cảm nghĩ của lời mời đánh giá. */}
      <SaveProgress storyId={story.id} chapter={chapter.number} storyTitle={story.title} />
    </>
  );
}
