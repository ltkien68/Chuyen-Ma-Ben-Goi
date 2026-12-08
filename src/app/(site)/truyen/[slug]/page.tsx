import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StoryCover from "@/components/story/StoryCover";
import StoryGrid from "@/components/story/StoryGrid";
import { getRelated, getStory } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

// Trả mảng rỗng: không dựng sẵn lúc build, nhưng mỗi trang dựng lần đầu sẽ được cache 5 phút như trang chủ.
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await getStory((await params).slug);
  return story ? { title: story.title, description: story.summary } : {};
}

export default async function StoryPage({ params }: Props) {
  const story = await getStory((await params).slug);
  if (!story) notFound();
  const related = await getRelated(story.id, story.genres.map((g) => g.id));
  const first = story.chapters[0];

  return (
    <div className="site-container py-8 md:py-12">
      <nav aria-label="Đường dẫn" className="mb-6 text-xs text-fog">
        <Link href="/" className="hover:text-wisp">Trang chủ</Link> / <Link href="/truyen" className="hover:text-wisp">Truyện</Link> /{" "}
        <span className="text-bone">{story.title}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-[18rem_1fr] md:gap-12">
        <div className="mx-auto aspect-[3/4] w-56 overflow-hidden rounded-xl border border-tide md:w-full">
          <StoryCover id={story.id} title={story.title} coverUrl={story.coverUrl} />
        </div>

        <div className="max-w-2xl">
          <h1 className="font-display text-5xl leading-none md:text-6xl">{story.title}</h1>
          <p className="mt-3 text-sm text-fog">
            {story.author}, đăng ngày {story.createdAt.toLocaleDateString("vi-VN")}. {story.views.toLocaleString("vi-VN")} lượt đọc.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {story.genres.map((g) => (
              <li key={g.id}>
                <Link href={`/the-loai/${g.slug}`} className="rounded-full border border-tide px-3 py-1 text-xs hover:border-wisp hover:text-wisp">
                  {g.name}
                </Link>
              </li>
            ))}
          </ul>

          {first && (
            <Link
              href={`/truyen/${story.slug}/chuong-${first.number}`}
              className="press mt-6 inline-block rounded-md bg-lantern px-6 py-3 font-semibold text-white hover:bg-blue-500"
            >
              Đọc từ đầu
            </Link>
          )}

          <h2 className="mt-10 text-lg font-semibold">Tóm tắt</h2>
          <p className="mt-2 font-read leading-relaxed text-bone/85">{story.summary}</p>

          <h2 className="mt-10 text-lg font-semibold">Danh sách chương</h2>
          <ol className="mt-3 divide-y divide-tide rounded-lg border border-tide">
            {story.chapters.map((c) => (
              <li key={c.number} className="reveal">
                <Link
                  href={`/truyen/${story.slug}/chuong-${c.number}`}
                  className="flex gap-4 px-4 py-3 text-sm hover:bg-abyss hover:text-wisp"
                >
                  <span className="w-16 shrink-0 text-fog">Phần {c.number}</span>
                  <span>{c.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="reveal mb-6 font-display text-4xl">Truyện cùng thể loại</h2>
          <StoryGrid stories={related} />
        </section>
      )}
    </div>
  );
}
