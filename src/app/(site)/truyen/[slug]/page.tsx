import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import Avatar from "@/components/auth/Avatar";
import ContinueButton from "@/components/story/ContinueButton";
import MyReview from "@/components/review/MyReview";
import AdminReply from "@/components/review/AdminReply";
import Stars from "@/components/review/Stars";
import { VoteButtons, VotesProvider } from "@/components/review/Votes";
import StoryCover from "@/components/story/StoryCover";
import StoryGrid from "@/components/story/StoryGrid";
import { getRelated, getReviews, getStory } from "@/lib/queries";
import { avgStars } from "@/lib/stars";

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
  const [related, reviews] = await Promise.all([getRelated(story.id, story.genres.map((g) => g.id)), getReviews(story.id)]);
  const avg = avgStars(story.ratingSum, story.ratingCount);
  const first = story.chapters[0];

  return (
    <div className="site-container py-8 md:py-12">
      <nav aria-label="Đường dẫn" className="mb-6 text-xs text-fog">
        <Link href="/" className="hover:text-wisp">Trang chủ</Link> / <Link href="/truyen" className="hover:text-wisp">Truyện</Link> /{" "}
        <span className="text-bone">{story.title}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-[18rem_1fr] md:gap-12">
        <ViewTransition name={`bia-${story.id}`} share="bia" default="none">
          <div className="mx-auto aspect-[3/4] w-56 overflow-hidden rounded-xl border border-tide md:w-full">
            <StoryCover id={story.id} title={story.title} coverUrl={story.coverUrl} />
          </div>
        </ViewTransition>

        <div className="max-w-2xl">
          <h1 className="font-display text-5xl leading-none md:text-6xl">{story.title}</h1>
          <p className="mt-3 text-sm text-fog">
            {story.author}, đăng ngày {story.createdAt.toLocaleDateString("vi-VN")}. {story.views.toLocaleString("vi-VN")} lượt đọc.
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-fog">
            {story.ratingCount > 0 ? (
              <>
                <Stars value={avg} />
                <span><span className="font-semibold text-bone">{avg}</span>/5 từ {story.ratingCount} đánh giá</span>
              </>
            ) : (
              <a href="#danh-gia" className="hover:text-wisp">Chưa có đánh giá, hãy là người đầu tiên</a>
            )}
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
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/truyen/${story.slug}/chuong-${first.number}`}
                className="press inline-block rounded-md bg-lantern px-6 py-3 font-semibold text-white hover:bg-blue-500"
              >
                Đọc từ đầu
              </Link>
              <ContinueButton storyId={story.id} />
            </div>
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

          <section id="danh-gia" className="mt-10 scroll-mt-20">
            <h2 className="text-lg font-semibold">Đánh giá</h2>
            <div className="mt-3 rounded-lg border border-tide p-4">
              <MyReview storyId={story.id} />
            </div>
            {reviews.length > 0 && (
              <VotesProvider storyId={story.id}>
              <ul className="mt-4 divide-y divide-tide">
                {reviews.map((r) => (
                  <li key={r.userId} className="flex gap-3 py-4">
                    <Avatar name={r.user.name} url={r.user.avatarUrl} className="size-9 text-sm" />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                        <span className="font-medium">{r.user.name}</span>
                        <Stars value={r.stars / 2} size="size-3.5" />
                        <span className="text-xs text-fog">{r.updatedAt.toLocaleDateString("vi-VN")}</span>
                      </p>
                      {r.content && <p className="mt-1 whitespace-pre-line break-words text-sm text-bone/85">{r.content}</p>}
                      <VoteButtons authorId={r.userId} initialLikes={r._count.votes} />
                      {r.reply && <AdminReply reply={r.reply} at={r.repliedAt} />}
                    </div>
                  </li>
                ))}
              </ul>
              </VotesProvider>
            )}
          </section>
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
