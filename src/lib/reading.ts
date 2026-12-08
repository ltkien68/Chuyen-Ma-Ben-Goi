// Ước tính tốc độ đọc tiếng Việt ~200 chữ/phút.
export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
export const readMinutes = (text: string) => Math.max(1, Math.round(wordCount(text) / 200));
