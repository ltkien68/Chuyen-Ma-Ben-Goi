import { prisma } from "./db";

// Không đặt trong file "use server": hàm export ở đó thành action ai cũng gọi được.
/** Tính lại điểm trung bình của truyện từ các đánh giá không bị từ chối. Gọi sau mọi thay đổi đánh giá. */
export async function recount(storyId: number) {
  const a = await prisma.review.aggregate({ where: { storyId, rejected: false }, _sum: { stars: true }, _count: { _all: true } });
  await prisma.story.update({ where: { id: storyId }, data: { ratingSum: a._sum.stars ?? 0, ratingCount: a._count._all } });
}

