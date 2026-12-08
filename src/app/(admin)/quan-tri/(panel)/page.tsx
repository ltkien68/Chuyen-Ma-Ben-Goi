import Link from "next/link";
import StoryCover from "@/components/story/StoryCover";
import { btnPrimary, field } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { adminListStories } from "@/lib/admin/queries";

type Props = { searchParams: Promise<{ q?: string }> };

export default async function AdminStoriesPage({ searchParams }: Props) {
  await requireAdmin();
  const { q } = await searchParams;
  const stories = await adminListStories(q?.trim());

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold">Truyện</h1>
        <form role="search" className="w-full sm:w-64">
          <input type="search" name="q" defaultValue={q} placeholder="Tìm theo tiêu đề" aria-label="Tìm truyện" className={`${field} py-2`} />
        </form>
        <Link href="/quan-tri/truyen/moi" className={btnPrimary}>Thêm truyện</Link>
      </div>
      <p className="mt-1 text-sm text-fog">{stories.length} truyện, mới sửa xếp trước.</p>

      {stories.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-tide px-6 py-14 text-center">
          <p className="text-bone">{q ? `Không có truyện nào khớp “${q}”.` : "Chưa có truyện nào."}</p>
          <p className="mt-1 text-sm text-fog">{q ? "Thử từ khóa khác, hoặc thêm truyện mới." : "Bắt đầu bằng truyện đầu tiên."}</p>
          <Link href="/quan-tri/truyen/moi" className={`${btnPrimary} mt-5`}>Thêm truyện</Link>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-tide border-y border-tide">
          {stories.map((s) => (
            <li key={s.id}>
              <Link href={`/quan-tri/truyen/${s.id}`} className="group flex items-center gap-4 py-3 hover:bg-abyss sm:px-2">
                <div className="h-16 w-12 shrink-0 overflow-hidden rounded border border-tide">
                  <StoryCover id={s.id} title={s.title} coverUrl={s.coverUrl} bare />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium group-hover:text-wisp">
                    {s.title}
                    {s.featured && <span className="ml-2 rounded bg-lantern/20 px-1.5 py-0.5 align-middle text-[11px] font-medium text-wisp">Banner</span>}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-fog">{s.genres.map((g) => g.name).join(", ") || "Chưa chọn thể loại"}</p>
                </div>
                <dl className="hidden shrink-0 grid-cols-3 gap-6 text-right text-sm sm:grid">
                  <div><dt className="text-xs text-fog">Chương</dt><dd className={s._count.chapters ? "" : "text-ember"}>{s._count.chapters}</dd></div>
                  <div><dt className="text-xs text-fog">Lượt đọc</dt><dd>{s.views.toLocaleString("vi-VN")}</dd></div>
                  <div className="w-20"><dt className="text-xs text-fog">Sửa lần cuối</dt><dd>{s.updatedAt.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" })}</dd></div>
                </dl>
                <span className="text-xs text-fog sm:hidden">{s._count.chapters} chương</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
