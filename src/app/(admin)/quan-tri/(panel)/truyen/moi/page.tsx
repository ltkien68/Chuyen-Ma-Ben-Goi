import Link from "next/link";
import StoryForm from "@/components/admin/StoryForm";
import { requireAdmin } from "@/lib/admin/auth";
import { getGenres } from "@/lib/queries";

export default async function NewStoryPage() {
  await requireAdmin();
  const genres = await getGenres();
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/quan-tri" className="text-sm text-fog hover:text-wisp">‹ Danh sách truyện</Link>
      <h1 className="mb-8 mt-2 text-2xl font-semibold">Thêm truyện</h1>
      <StoryForm genres={genres} />
      <p className="mt-8 text-sm text-fog">Tạo truyện xong sẽ chuyển sang trang thêm chương.</p>
    </div>
  );
}
