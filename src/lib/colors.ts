import { NAMED_TAGS } from "@/lib/tags";

// Lớp Tailwind viết nguyên chữ để trình biên dịch nhận ra. 12 màu, đủ cho các tag đã đặt tên và dư cho tag "Mê ...".
const TAG_COLORS = [
  "border-sky-400/40 bg-sky-400/10 text-sky-300",
  "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  "border-amber-400/40 bg-amber-400/10 text-amber-300",
  "border-rose-400/40 bg-rose-400/10 text-rose-300",
  "border-violet-400/40 bg-violet-400/10 text-violet-300",
  "border-orange-400/40 bg-orange-400/10 text-orange-300",
  "border-teal-400/40 bg-teal-400/10 text-teal-300",
  "border-pink-400/40 bg-pink-400/10 text-pink-300",
  "border-lime-400/40 bg-lime-400/10 text-lime-300",
  "border-cyan-400/40 bg-cyan-400/10 text-cyan-300",
  "border-fuchsia-400/40 bg-fuchsia-400/10 text-fuchsia-300",
  "border-indigo-400/40 bg-indigo-400/10 text-indigo-300",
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

/** Tag đã đặt tên: mỗi tag một màu khác nhau. Tag khác ("Mê ...") rơi vào các màu còn lại theo tên. */
export function tagColor(tag: string) {
  const i = NAMED_TAGS.indexOf(tag);
  return TAG_COLORS[i >= 0 ? i : NAMED_TAGS.length + (hash(tag) % (TAG_COLORS.length - NAMED_TAGS.length))];
}

/** Nền avatar chữ cái: ngẫu nhiên theo tên nhưng cố định, cùng một người luôn cùng một màu. */
export const avatarColor = (name: string) => AVATAR_COLORS[hash(name.trim()) % AVATAR_COLORS.length];
