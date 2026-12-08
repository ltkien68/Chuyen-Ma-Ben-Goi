export type StoryCardData = {
  id: number;
  slug: string;
  title: string;
  coverUrl: string | null;
  genres: { name: string; slug: string }[];
};
