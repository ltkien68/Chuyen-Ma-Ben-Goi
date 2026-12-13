import { NAMED_TAGS } from "@/lib/tags";

// Màu danh hiệu (tông 300), đủ cho các thể loại đã đặt tên và dư cho danh hiệu "Mê ...". Hiệu ứng theo mốc ở globals.css.
const TAG_COLORS = [
  "#7dd3fc", "#6ee7b7", "#fcd34d", "#fda4af", "#c4b5fd", "#fdba74",
  "#5eead4", "#f9a8d4", "#bef264", "#67e8f9", "#f0abfc", "#a5b4fc",
];

const AVATAR_COLORS = [
  "bg-sky-600", "bg-emerald-600", "bg-amber-600", "bg-rose-600", "bg-violet-600", "bg-orange-600",
  "bg-teal-600", "bg-pink-600", "bg-lime-700", "bg-cyan-600", "bg-fuchsia-600", "bg-indigo-600",
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.codePointAt(0)!) >>> 0;
  return h;
}

/** Thể loại đã đặt tên: mỗi thể loại một màu khác nhau. Thể loại khác ("Mê ...") rơi vào các màu còn lại theo tên. */
export function tagColor(tag: string) {
  const i = NAMED_TAGS.indexOf(tag);
  return TAG_COLORS[i >= 0 ? i : NAMED_TAGS.length + (hash(tag) % (TAG_COLORS.length - NAMED_TAGS.length))];
}

/** Nền avatar chữ cái: ngẫu nhiên theo tên nhưng cố định, cùng một người luôn cùng một màu. */
export const avatarColor = (name: string) => AVATAR_COLORS[hash(name.trim()) % AVATAR_COLORS.length];
