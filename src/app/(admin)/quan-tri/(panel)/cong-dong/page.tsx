import Composer from "@/components/community/Composer";
import DeleteButton from "@/components/admin/DeleteButton";
import { btnGhost, btnPrimary, hint } from "@/components/admin/ui";
import { approvePost, rejectPost, removeComment } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminPost, uploadAdminPostImage } from "@/lib/community";
import { prisma } from "@/lib/db";

const sized = (u: string) => u.replace("/f_auto,q_auto/", "/f_auto,q_auto,w_400/");

export default async function AdminCommunityPage() {
  await requireAdmin();
  const [pending, published, comments] = await Promise.all([
    prisma.post.findMany({
      where: { approved: false },
      orderBy: { id: "asc" }, // bài cũ chờ lâu nhất lên đầu
      take: 50,
      select: { id: true, content: true, images: true, createdAt: true, author: { select: { name: true } } },
    }),
    prisma.post.findMany({
      where: { approved: true },
      orderBy: { id: "desc" },
      take: 50,
      select: { id: true, content: true, images: true, byAdmin: true, createdAt: true, author: { select: { name: true } } },
    }),
    prisma.comment.findMany({
      orderBy: { id: "desc" },
      take: 50, // shortcut: chưa phân trang, thêm khi bình luận nhiều
      select: { id: true, content: true, createdAt: true, author: { select: { name: true } }, post: { select: { content: true } } },
    }),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold">Cộng đồng</h1>
        <p className="mt-1 text-sm text-fog">Bài mới chờ duyệt mới hiện công khai. Bình luận hiện ngay, quản trị xóa khi cần.</p>
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">Đăng bài với tên ADMIN</h2>
        <Composer create={createAdminPost} upload={uploadAdminPostImage} />
        <p className={hint}>Bài tự được duyệt và hiện ở trang Cộng đồng với logo và nhãn ADMIN.</p>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Chờ duyệt ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-fog">Không có bài nào chờ duyệt.</p>
        ) : (
          <ul className="divide-y divide-tide border-y border-tide">
            {pending.map((p) => (
              <li key={p.id} className="space-y-3 py-4 text-sm">
                <p className="flex items-center gap-2">
                  <span className="font-medium">{p.author?.name ?? "ADMIN"}</span>
                  <span className="text-xs text-fog">{p.createdAt.toLocaleString("vi-VN")}</span>
                </p>
                {p.content && <p className="whitespace-pre-line break-words text-bone/90">{p.content}</p>}
                {p.images.length > 0 && (
                  <div className="flex gap-2">
                    {p.images.map((u) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={u} src={sized(u)} alt="" loading="lazy" className="h-32 rounded-md border border-tide object-cover" />
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <form action={approvePost.bind(null, p.id)}>
                    <button className={btnPrimary}>Duyệt</button>
                  </form>
                  <DeleteButton action={rejectPost.bind(null, p.id)} confirmText="Từ chối và xóa bài này?" className={`${btnGhost} text-ember`}>
                    Từ chối
                  </DeleteButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className={hint}>Từ chối là xóa hẳn bài. Ảnh đính kèm vẫn còn trên Cloudinary.</p>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Bài đã đăng</h2>
        {published.length === 0 ? (
          <p className="text-sm text-fog">Chưa có bài nào.</p>
        ) : (
          <ul className="divide-y divide-tide border-y border-tide">
            {published.map((p) => (
              <li key={p.id} className="flex items-start gap-3 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2">
                    <span className="font-medium">{p.byAdmin ? "ADMIN" : p.author?.name}</span>
                    <span className="text-xs text-fog">{p.createdAt.toLocaleString("vi-VN")}</span>
                  </p>
                  <p className="mt-0.5 line-clamp-2 whitespace-pre-line break-words text-bone/90">{p.content || `(${p.images.length} ảnh)`}</p>
                </div>
                <DeleteButton action={rejectPost.bind(null, p.id)} confirmText="Xóa bài này? Bình luận và cảm xúc của bài cũng mất." className="shrink-0 text-xs">
                  Xóa
                </DeleteButton>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Bình luận gần đây</h2>
        {comments.length === 0 ? (
          <p className="text-sm text-fog">Chưa có bình luận nào.</p>
        ) : (
          <ul className="divide-y divide-tide border-y border-tide">
            {comments.map((c) => (
              <li key={c.id} className="flex items-start gap-3 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2">
                    <span className="font-medium">{c.author.name}</span>
                    <span className="text-xs text-fog">{c.createdAt.toLocaleString("vi-VN")}</span>
                  </p>
                  <p className="mt-0.5 whitespace-pre-line break-words text-bone/90">{c.content}</p>
                  {c.post.content && <p className="mt-1 line-clamp-1 text-xs text-fog">Trong bài: {c.post.content}</p>}
                </div>
                <DeleteButton action={removeComment.bind(null, c.id)} confirmText="Xóa bình luận này?" className="shrink-0 text-xs">
                  Xóa
                </DeleteButton>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
