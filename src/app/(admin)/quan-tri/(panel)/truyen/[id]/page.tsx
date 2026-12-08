import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "@/components/admin/DeleteButton";
import StoryForm from "@/components/admin/StoryForm";
import { btnGhost, btnPrimary } from "@/components/admin/ui";
import { deleteChapter, deleteStory } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { adminGetStory } from "@/lib/admin/queries";
import { getGenres } from "@/lib/queries";
import { readMinutes, wordCount } from "@/lib/reading";

type Props = { params: Promise<{ id: string }> };

export default async function EditStoryPage({ params }: Props) {
  await requireAdmin();
  const id = Number((await params).id);
  const [story, genres] = await Promise.all([Number.isInteger(id) ? adminGetStory(id) : null, getGenres()]);
  if (!story) notFound();
  const base = `/quan-tri/truyen/${story.id}`;

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/quan-tri" className="text-sm text-fog hover:text-wisp">‹ Danh sách truyện</Link>
      <div className="mb-8 mt-2 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold">{story.title}</h1>
        <Link href={`/truyen/${story.slug}`} target="_blank" className={btnGhost}>Xem trên web</Link>
      </div>

      {/* Chỉ gửi các trường form cần, không gửi nội dung chương xuống trình duyệt */}
      <StoryForm
        story={{ id: story.id, title: story.title, slug: story.slug, summary: story.summary, author: story.author, coverUrl: story.coverUrl, bannerUrl: story.bannerUrl, featured: story.featured, genres: story.genres }}
        genres={genres}
      />

      <section className="mt-14" aria-labelledby="chapters">
        <div className="flex items-center gap-3 border-b border-tide pb-3">
          <h2 id="chapters" className="mr-auto text-lg font-semibold">Chương ({story.chapters.length})</h2>
          <Link href={`${base}/chuong/moi`} className={btnPrimary}>Thêm chương</Link>
        </div>
        {story.chapters.length === 0 ? (
          <p className="py-8 text-sm text-fog">
            Truyện chưa có chương nên người đọc chưa bấm “Đọc từ đầu” được. Thêm chương đầu tiên để truyện đọc được.
          </p>
        ) : (
          <ol className="divide-y divide-tide">
            {story.chapters.map((c) => (
              <li key={c.id} className="flex items-center gap-4 py-3">
                <span className="w-14 shrink-0 text-sm text-fog">Phần {c.number}</span>
                <Link href={`${base}/chuong/${c.id}`} className="min-w-0 flex-1 truncate hover:text-wisp">{c.title}</Link>
                <span className="hidden shrink-0 text-xs text-fog sm:block">
                  {wordCount(c.content).toLocaleString("vi-VN")} chữ, ~{readMinutes(c.content)} phút đọc
                </span>
                <DeleteButton
                  action={deleteChapter.bind(null, story.id, c.id)}
                  confirmText={`Xóa “Phần ${c.number}: ${c.title}”? Không hoàn tác được. Các phần sau sẽ được đánh số lại.`}
                  className="shrink-0 text-sm"
                >
                  Xóa
                </DeleteButton>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-14 rounded-lg border border-ember/40 p-5">
        <h2 className="font-semibold">Xóa truyện</h2>
        <p className="mt-1 text-sm text-fog">Xóa truyện và toàn bộ {story.chapters.length} chương. Không hoàn tác được.</p>
        <DeleteButton
          action={deleteStory.bind(null, story.id)}
          confirmText={`Xóa vĩnh viễn “${story.title}” cùng ${story.chapters.length} chương?`}
          className="mt-3 rounded-md border border-ember/60 px-4 py-2 text-sm font-medium hover:bg-ember/10 hover:no-underline"
        >
          Xóa truyện này
        </DeleteButton>
      </section>
    </div>
  );
}
