import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getGenres } from "@/lib/queries";

export const revalidate = 300; // dữ liệu được làm mới mỗi 5 phút

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const genres = await getGenres();
  return (
    <div className="flex min-h-dvh flex-col">
      <Header genres={genres} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
