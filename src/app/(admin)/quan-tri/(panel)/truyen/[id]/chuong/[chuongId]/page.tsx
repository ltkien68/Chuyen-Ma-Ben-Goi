import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterForm from "@/components/admin/ChapterForm";
import { requireAdmin } from "@/lib/admin/auth";
import { adminGetChapter } from "@/lib/admin/queries";
import { prisma } from "@/lib/db";

type Props = { params: Promise<{ id: string; chuongId: string }> };

export default async function EditChapterPage({ params }: Props) {
  await requireAdmin();
  const p = await params;
  const storyId = Number(p.id);
  const chapterId = Number(p.chuongId);
  if (!Number.isInteger(storyId) || !Number.isInteger(chapterId)) notFound();
  const [story, chapter] = await Promise.all([
    prisma.story.findUnique({ where: { id: storyId }, select: { id: true, title: true, slug: true } }),
    adminGetChapter(storyId, chapterId),
  ]);
  if (!story || !chapter) notFound();

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={`/quan-tri/truyen/${story.id}`} className="mr-auto text-sm text-fog hover:text-wisp">‹ {story.title}</Link>
        <Link href={`/truyen/${story.slug}/chuong-${chapter.number}`} target="_blank" className="text-sm text-fog hover:text-wisp">Xem trên web</Link>
      </div>
      <h1 className="mb-6 mt-2 text-2xl font-semibold">Sửa chương</h1>
      <ChapterForm
        storyId={story.id}
        storyTitle={story.title}
        number={chapter.number}
        chapter={{ id: chapter.id, title: chapter.title, content: chapter.content }}
      />
    </div>
  );
}
