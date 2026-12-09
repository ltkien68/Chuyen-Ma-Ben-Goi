// Không đặt trong file "use server" được (file đó chỉ export hàm async), nên để riêng ở đây.
export const REACTIONS = [
  { type: "LIKE", emoji: "👍", label: "Thích" },
  { type: "LOVE", emoji: "❤️", label: "Tim" },
  { type: "HAHA", emoji: "😂", label: "Haha" },
  { type: "SAD", emoji: "😢", label: "Buồn" },
  { type: "ANGRY", emoji: "😡", label: "Tức" },
] as const;

export type ReactionType = (typeof REACTIONS)[number]["type"];
export const isReaction = (v: unknown): v is ReactionType => REACTIONS.some((r) => r.type === v);

export const MAX_POST = 500;
export const MAX_COMMENT = 300;
export const MAX_IMAGES = 2;
