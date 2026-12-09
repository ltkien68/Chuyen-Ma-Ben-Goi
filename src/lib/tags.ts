// Không import prisma ở đây: file này dùng được cả ở client.
/* Tag theo thể loại: đọc đủ TAG_AT chương (khác nhau) của một thể loại thì mở khóa tag của thể loại đó.
   Truyện thuộc nhiều thể loại thì mỗi chương tính cho tất cả các thể loại ấy.
   Đổi mốc hoặc tên tag: sửa ngay ở đây. Thể loại mới chưa đặt tên thì tag là "Mê <tên thể loại>". */
export const TAG_AT = 10;

const TAG_NAMES: Record<string, string> = {
  "chuyen-ma-co-that": "Nhân chứng bóng đêm",
  "kinh-di-dan-gian": "Người giữ truyền thuyết",
  "ky-an": "Thám tử cõi âm",
  "tam-linh-lang-que": "Người làng bên kia",
  "truyen-ma-thoi-xua": "Sử gia cõi âm",
  "hai-huoc": "Ma cười",
};

/** Tên các tag đã đặt, theo thứ tự cố định: TagBadge dựa vào đó để mỗi tag một màu riêng. */
export const NAMED_TAGS = Object.values(TAG_NAMES);

export const tagName = (g: { slug: string; name: string }) => TAG_NAMES[g.slug] ?? `Mê ${g.name}`;
