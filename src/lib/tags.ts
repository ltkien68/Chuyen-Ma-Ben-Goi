// Không import prisma ở đây: file này dùng được cả ở client.
/* Danh hiệu theo thể loại: đọc đủ số chương (khác nhau) của một thể loại thì lên mốc của thể loại đó.
   Truyện thuộc nhiều thể loại thì mỗi chương tính cho tất cả các thể loại ấy.
   Đổi mốc hoặc tên danh hiệu: sửa ngay ở đây. Mỗi thể loại có đúng một tên cho mỗi mốc. */
export const TIERS = [10, 20, 50, 80, 100];

const TAG_NAMES: Record<string, string[]> = {
  "chuyen-ma-co-that": ["Nhân chứng bóng đêm", "Người gác giờ Tý", "Kẻ đối thoại vong hồn", "Chủ nhân nhãn âm", "Phán quan dạ giới"],
  "kinh-di-dan-gian": ["Người giữ truyền thuyết", "Thầy bùa làng", "Pháp sư trấn yểm", "Chưởng môn âm dương", "Tổ sư trừ tà"],
  "ky-an": ["Thám tử cõi âm", "Kẻ lần dấu máu", "Bộ đầu âm ty", "Thần thám u minh", "Diêm La phá án"],
  "tam-linh-lang-que": ["Người làng bên kia", "Thủ từ miếu hoang", "Thầy đồng làng Vọng", "Hộ pháp cây đa", "Thành hoàng bóng đêm"],
  "truyen-ma-thoi-xua": ["Sứ gia cõi âm", "Thư lại sổ sinh tử", "Học sĩ âm triều", "Quốc sư u minh", "Đế vương cổ mộ"],
  "hai-huoc": ["Ma cười", "Quỷ tếu", "Trùm chọc ma", "Đại vương tấu hài", "Thánh cười âm phủ"],
  "creepypasta": ["Kẻ lướt đêm", "Thợ săn mã độc", "Người giải tin đồn", "Chúa tể diễn đàn đen", "Huyền thoại mạng âm"],
  "tinh-cam": ["Người nặng duyên âm", "Kẻ giữ lời thề", "Ông tơ cõi âm", "Tri kỷ vong linh", "Nguyệt lão u minh"],
  "truyen-dai": ["Kẻ thức thâu đêm", "Người canh trường dạ", "Lữ khách vô tận", "Chủ nhân thiên truyện", "Bất tử đêm trường"],
  "truyen-ngan": ["Kẻ nghe vội", "Người gom mảnh hồn", "Thợ săn đoản khúc", "Bậc thầy đoản hồn", "Vạn truyện chi vương"],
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
