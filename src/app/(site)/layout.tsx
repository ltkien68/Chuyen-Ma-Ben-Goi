import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BackFade from "@/components/layout/BackFade";
import LoadingScreen from "@/components/layout/LoadingScreen";
import { ViewTransition } from "react";
import { getGenres } from "@/lib/queries";

export const revalidate = 300; // dữ liệu được làm mới mỗi 5 phút

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const genres = await getGenres();
  return (
    <div className="flex min-h-dvh flex-col">
      <Header genres={genres} />
      <main className="flex-1">
        {/* Chuyển trang: trang mới hiện lên từ sương nhẹ (CSS .page trong globals.css).
            Đổi tab sắp xếp mang type "giu-trang" để không chạy, nhường cho hiệu ứng ô xanh. */}
        <ViewTransition default={{ "giu-trang": "none", default: "page" }}>
          {/* Một khối duy nhất: trang có nhiều khối con thì mỗi khối bị chụp riêng và nhảy chỗ, đè lên nhau. */}
          <div className="trang">{children}</div>
        </ViewTransition>
      </main>
      <Footer />
      <BackFade />
      <LoadingScreen />
    </div>
  );
}
