import type { Metadata } from "next";
import CommunityFeed from "@/components/community/CommunityFeed";
import { loadFeed } from "@/lib/community";

export const metadata: Metadata = { title: "Cộng đồng", description: "Nơi người đọc kể chuyện, chia sẻ cảm nghĩ và trò chuyện." };
export const dynamic = "force-dynamic"; // bài mới và cảm xúc của riêng người đọc, không cache chung

export default async function CommunityPage() {
  const feed = await loadFeed(null);
  return (
    <div className="site-container py-8 md:py-12">
      <div className="mx-auto max-w-xl">
        <h1 className="font-display text-4xl leading-none md:text-5xl">Cộng đồng</h1>
        <p className="mb-6 mt-2 text-sm text-fog">Kể một chuyện lạ, chia sẻ cảm nghĩ, trò chuyện cùng người đọc khác.</p>
        <CommunityFeed initial={feed} />
      </div>
    </div>
  );
}
