import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroSlider from "@/components/story/HeroSlider";
import SectionHeading from "@/components/story/SectionHeading";
import StoryGrid from "@/components/story/StoryGrid";
import ContinueReading from "@/components/story/ContinueReading";
import { getFeatured, getHot, getLatest } from "@/lib/queries";

export default async function HomePage() {
  const [featured, latest, hot] = await Promise.all([getFeatured(), getLatest(), getHot()]);

  return (
    <>
      {/* Banner tràn sát hai mép màn hình và dính liền header */}
      {featured.length > 0 && <HeroSlider slides={featured} />}

      <div className="site-container space-y-16 py-8 md:space-y-24 md:py-12">
      <ContinueReading />

      <section>
        <SectionHeading title="Truyện mới nhất" note="Những câu chuyện vừa được kể">
          {/* Chữ và mũi tên chồng một ô nên rê chuột không làm xê dịch gì */}
          <Link href="/truyen" className="group grid place-items-center py-1 text-sm text-wisp">
            <span className="[grid-area:1/1] transition-[opacity,translate,filter] duration-200 ease-out group-hover:translate-x-2 group-hover:opacity-0 group-hover:blur-[2px] group-focus-visible:translate-x-2 group-focus-visible:opacity-0">
              Xem tất cả
            </span>
            <ArrowRight
              aria-hidden
              className="size-5 [grid-area:1/1] -translate-x-2 opacity-0 blur-[2px] transition-[opacity,translate,filter] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-hover:blur-none group-focus-visible:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:blur-none"
            />
          </Link>
        </SectionHeading>
        <StoryGrid stories={latest} />
      </section>

      <section>
        <SectionHeading title="Đang được đọc nhiều" note="Xếp theo lượt đọc" />
        <StoryGrid stories={hot} ranked />
      </section>
      </div>
    </>
  );
}
