import StoryCard from "./StoryCard";
import type { StoryCardData } from "./types";

export default function StoryGrid({ stories, ranked = false }: { stories: StoryCardData[]; ranked?: boolean }) {
  if (stories.length === 0) {
    return <p className="py-16 text-center text-fog">Chưa có truyện nào ở đây. Thử tìm với từ khóa khác.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {stories.map((s, i) => (
        <StoryCard key={s.id} story={s} rank={ranked ? i + 1 : undefined} />
      ))}
    </div>
  );
}
