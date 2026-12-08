// Không import prisma ở đây: dùng được cả ở client.
/** Điểm trung bình (thang 5, làm tròn 1 chữ số) từ cột ratingSum (nửa sao) và ratingCount của Story. */
export const avgStars = (sum: number, count: number) => (count ? Math.round((sum / count / 2) * 10) / 10 : 0);
