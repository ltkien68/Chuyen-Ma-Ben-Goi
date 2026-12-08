export type StoryCardData = {
  id: number;
  slug: string;
  title: string;
  coverUrl: string | null;
  ratingSum: number; // nửa sao, xem src/lib/stars.ts
  ratingCount: number;
  views: number;
  genres: { name: string; slug: string }[];
};
