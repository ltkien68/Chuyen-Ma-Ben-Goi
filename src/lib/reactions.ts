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

// Biểu tượng ngón cái dùng chung cho nút thích ở đánh giá và ở bài viết.
export const THUMB_PATH = "M7 10v11H3V10h4Zm2 11V10l4-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H9Z";

// Màu chữ khi mình đã thả cảm xúc đó.
export const REACTION_COLOR: Record<ReactionType, string> = {
  LIKE: "text-wisp",
  LOVE: "text-ember",
  HAHA: "text-amber-300",
  SAD: "text-amber-300",
  ANGRY: "text-orange-400",
};
