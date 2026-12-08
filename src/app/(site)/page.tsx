import Link from "next/link";
import HeroSlider from "@/components/story/HeroSlider";
import SectionHeading from "@/components/story/SectionHeading";
import StoryGrid from "@/components/story/StoryGrid";
import ContinueReading from "@/components/story/ContinueReading";
import { getFeatured, getHot, getLatest } from "@/lib/queries";

export default async function HomePage() {
  const [featured, latest, hot] = await Promise.all([getFeatured(), getLatest(), getHot()]);

  return (
    <div className="site-container space-y-16 py-8 md:space-y-24 md:py-12">
      {featured.length > 0 && <HeroSlider slides={featured} />}

      <ContinueReading />

      <section>
        <SectionHeading title="Truyện mới nhất" note="Những câu chuyện vừa được kể">
          <Link href="/truyen" className="text-sm text-wisp hover:underline">Xem tất cả</Link>
        </SectionHeading>
        <StoryGrid stories={latest} />
      </section>

      <section>
        <SectionHeading title="Đang được đọc nhiều" note="Xếp theo lượt đọc" />
        <StoryGrid stories={hot} ranked />
      </section>
    </div>
  );
}
