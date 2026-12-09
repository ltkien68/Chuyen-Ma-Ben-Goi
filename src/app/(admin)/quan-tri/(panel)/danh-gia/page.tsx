import Link from "next/link";
import BannedWordForm from "@/components/admin/BannedWordForm";
import DeleteButton from "@/components/admin/DeleteButton";
import ReplyForm from "@/components/admin/ReplyForm";
import { hint } from "@/components/admin/ui";
import Stars from "@/components/review/Stars";
import { removeBannedWord } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";

export default async function AdminReviewsPage() {
  await requireAdmin();
  const [words, rejected, total, recent] = await Promise.all([
    prisma.bannedWord.findMany({ orderBy: { word: "asc" }, select: { id: true, word: true } }),
    prisma.review.findMany({
      where: { rejected: true },
      orderBy: { updatedAt: "desc" },
      take: 50,
      select: {
        userId: true,
        stars: true,
        content: true,
        updatedAt: true,
        user: { select: { name: true } },
        story: { select: { id: true, slug: true, title: true } },
      },
    }),
    prisma.review.count(),
    prisma.review.findMany({
      where: { rejected: false },
      orderBy: { updatedAt: "desc" },
      take: 30, // shortcut: chưa phân trang, thêm khi đánh giá nhiều
      select: {
        userId: true,
        stars: true,
        content: true,
        reply: true,
        updatedAt: true,
        user: { select: { name: true } },
        story: { select: { id: true, slug: true, title: true } },
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold">Đánh giá</h1>
        <p className="mt-1 text-sm text-fog">{total} đánh giá. Quản trị không xóa đánh giá: thêm từ nhạy cảm để từ chối những cảm nghĩ có từ đó.</p>
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">Từ nhạy cảm</h2>
        <p className={hint}>
          Cảm nghĩ chứa từ (khớp nguyên từ, không phân biệt hoa thường) sẽ không gửi được, người viết phải sửa lại.
          Thêm từ mới thì các đánh giá đang hiện có từ đó bị từ chối ngay, người viết được mời đánh giá lại.
          Xóa từ không tự khôi phục các đánh giá đã bị từ chối.
        </p>
        <BannedWordForm />
        {words.length === 0 ? (
          <p className="text-sm text-fog">Chưa có từ nào.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {words.map((w) => (
              <li key={w.id} className="flex items-center gap-2 rounded-full border border-tide px-3 py-1 text-sm">
                {w.word}
                <DeleteButton action={removeBannedWord.bind(null, w.id)} confirmText={`Bỏ “${w.word}” khỏi danh sách từ nhạy cảm?`} className="text-xs">
                  <span aria-label={`Bỏ ${w.word}`}>Bỏ</span>
                </DeleteButton>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Trả lời đánh giá</h2>
        <p className={hint}>Phản hồi hiện công khai dưới đánh giá, với tên ADMIN và logo của app.</p>
        {recent.length === 0 ? (
          <p className="text-sm text-fog">Chưa có đánh giá nào.</p>
        ) : (
          <ul className="divide-y divide-tide border-y border-tide">
            {recent.map((r) => (
              <li key={`${r.userId}-${r.story.id}`} className="py-3 text-sm">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium">{r.user.name}</span>
                  <span className="text-fog">về</span>
                  <Link href={`/truyen/${r.story.slug}`} target="_blank" className="text-wisp hover:underline">{r.story.title}</Link>
                  <Stars value={r.stars / 2} size="size-3.5" />
                  <span className="text-xs text-fog">{r.updatedAt.toLocaleDateString("vi-VN")}</span>
                </p>
                {r.content && <p className="mt-1 whitespace-pre-line break-words text-bone/80">{r.content}</p>}
                <ReplyForm storyId={r.story.id} authorId={r.userId} current={r.reply ?? ""} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Đang bị từ chối ({rejected.length})</h2>
        {rejected.length === 0 ? (
          <p className="text-sm text-fog">Không có đánh giá nào bị từ chối.</p>
        ) : (
          <ul className="divide-y divide-tide border-y border-tide">
            {rejected.map((r) => (
              <li key={`${r.userId}-${r.story.id}`} className="py-3 text-sm">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium">{r.user.name}</span>
                  <span className="text-fog">về</span>
                  <Link href={`/truyen/${r.story.slug}`} target="_blank" className="text-wisp hover:underline">{r.story.title}</Link>
                  <Stars value={r.stars / 2} size="size-3.5" />
                  <span className="text-xs text-fog">{r.updatedAt.toLocaleDateString("vi-VN")}</span>
                </p>
                {r.content && <p className="mt-1 whitespace-pre-line break-words text-bone/80">{r.content}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
