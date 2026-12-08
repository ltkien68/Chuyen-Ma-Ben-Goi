// Không import prisma ở đây: dùng được cả ở client và bài tự kiểm tra.

/** Chuẩn hóa để so: chữ thường, NFC (gõ telex/VNI ra cùng một chuỗi), gộp khoảng trắng. */
export const normalizeWord = (s: string) => s.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Từ cấm đầu tiên có trong text, hoặc null. Khớp nguyên từ: cấm "ma" thì "con ma" bị chặn, "sáng mai" thì không. */
export function findBanned(text: string, words: string[]) {
  const t = normalizeWord(text);
  return words.find((w) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(w)}(?![\\p{L}\\p{N}])`, "u").test(t)) ?? null;
}
