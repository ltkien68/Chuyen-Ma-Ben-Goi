import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Quản trị", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  // Chấm đỏ: đánh giá mới và bài chờ duyệt kể từ lần cuối bấm vào mục đó (chưa bấm lần nào thì tính hết).
  const jar = await cookies();
  const since = (k: string) => new Date(Number(jar.get(`qt_seen_${k}`)?.value) || 0);
  const [newReviews, pendingPosts] = await Promise.all([
    prisma.review.count({ where: { rejected: false, createdAt: { gt: since("reviews") } } }),
    prisma.post.count({ where: { approved: false, createdAt: { gt: since("posts") } } }),
  ]);
  return (
    <div className="lg:flex">
      <AdminNav newReviews={newReviews} pendingPosts={pendingPosts} />
      <main className="min-w-0 flex-1 px-4 py-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
