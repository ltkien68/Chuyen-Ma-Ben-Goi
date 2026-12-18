// Không import prisma ở đây: file này dùng được cả ở client.
/* Danh hiệu theo thể loại: đọc đủ số chương (khác nhau) của một thể loại thì lên mốc của thể loại đó.
   Truyện thuộc nhiều thể loại thì mỗi chương tính cho tất cả các thể loại ấy.
   Đổi mốc hoặc tên danh hiệu: sửa ngay ở đây. Mỗi thể loại có đúng một tên cho mỗi mốc. */
export const TIERS = [10, 20, 50, 80, 100];

const TAG_NAMES: Record<string, string[]> = {
  "chuyen-ma-co-that": ["Nhân Chứng Bóng Đêm", "Tý Dạ Canh", "Con Mắt Thứ Ba", "Vấn Hồn Nhân", "Phán Quan Dạ Giới"],
  "kinh-di-dan-gian": ["Thủ Thuyết Nhân", "Thôn Phù Đạo Trưởng", "Pháp Sư Trấn Yểm", "Chưởng Môn Âm Dương", "Tổ Sư Trừ Tà"],
  "ky-an": ["Thám Tử Cõi Âm", "Kẻ Lần Dấu Máu", "Thám Tử Lừng Danh", "Thần Thám U Minh", "Diêm La Phá Án"],
  "tam-linh-lang-que": ["Lân Thôn Nhân", "Thủ Từ Miếu Hoang", "Thầy Đồng Làng Vọng", "Hộ Pháp Cây Đa", "Thành Hoàng Bóng Đêm"],
  "truyen-ma-thoi-xua": ["Sứ Giả Cõi Âm", "Thư Lại Sổ Sinh Tử", "Học Sĩ Âm Triều", "Quốc Sư U Minh", "Đế Vương Cổ Mộ"],
  "hai-huoc": ["Ma Cười", "Quỷ Tếu", "Trùm Chọc Ma", "Đại Vương Tấu Hài", "Thánh Cười Âm Phủ"],
  "creepypasta": ["Văn Thanh Giả", "Kiến Ảnh Giả", "Tri Danh Giả", "Dẫn Hồn Giả", "Vô Ảnh Chủ"],
  "tinh-cam": ["Hữu Duyên Nhân", "Kẻ Giữ Lời Thề", "Hệ Hồn Nhân", "Đồng Mệnh Nhân", "Sinh Tử Tri Kỷ"],
  "truyen-dai": ["Thâu Đêm", "Người Canh Trường Dạ", "Lữ Khách Vô Tận", "Chủ Nhân Thiên Truyện", "Bất Tử Đêm Trường"],
  "truyen-ngan": ["Kẻ Nghe Vội", "Người Gom Mảnh Hồn", "Thợ Săn Đoản Khúc", "Bậc Thầy Đoản Hồn", "Vạn Truyện Chi Vương"],
};

/** Tên mốc đầu của các thể loại đã đặt tên, theo thứ tự cố định: dựa vào đó để mỗi thể loại một màu riêng. */
export const NAMED_TAGS = Object.values(TAG_NAMES).map((names) => names[0]);

/** Tên danh hiệu của từng mốc. Thể loại mới chưa đặt tên thì ghép từ tên thể loại. */
export const tagNames = (g: { slug: string; name: string }) =>
  TAG_NAMES[g.slug] ?? [`Mê ${g.name}`, `Nghiền ${g.name}`, `Cao thủ ${g.name}`, `Bậc thầy ${g.name}`, `Huyền thoại ${g.name}`];

/** Số mốc đã đạt: 0 là chưa có danh hiệu, TIERS.length là cao nhất. */
export const levelOf = (read: number) => TIERS.filter((t) => read >= t).length;

/** Bậc đem hiện: bậc người dùng chọn, không vượt bậc đã đạt; chưa chọn (null) thì là bậc cao nhất. */
export const shownLevel = (level: number, chosen: number | null) => Math.min(chosen ?? level, level);

/** `base` là tên mốc đầu, dùng để chọn màu của thể loại. */
export type Badge = { name: string; base: string; level: number };

export const badgeOf = (names: string[], level: number): Badge | null => (level > 0 ? { name: names[level - 1], base: names[0], level } : null);
