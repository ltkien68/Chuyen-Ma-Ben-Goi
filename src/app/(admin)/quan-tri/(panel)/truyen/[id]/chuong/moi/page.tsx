import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterForm from "@/components/admin/ChapterForm";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";

type Props = { params: Promise<{ id: string }> };

export default async function NewChapterPage({ params }: Props) {
  await requireAdmin();
  const id = Number((await params).id);
  const story = Number.isInteger(id)
    ? await prisma.story.findUnique({ where: { id }, select: { id: true, title: true, _count: { select: { chapters: true } } } })
    : null;
  if (!story) notFound();

  return (
    <div>
      <Link href={`/quan-tri/truyen/${story.id}`} className="text-sm text-fog hover:text-wisp">‹ {story.title}</Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold">Thêm chương</h1>
      <ChapterForm storyId={story.id} storyTitle={story.title} number={story._count.chapters + 1} />
    </div>
  );
}
