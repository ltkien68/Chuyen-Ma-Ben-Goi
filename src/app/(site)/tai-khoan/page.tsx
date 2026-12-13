import type { Metadata } from "next";
import ProfilePanel from "@/components/auth/ProfilePanel";

export const metadata: Metadata = { title: "Thông tin cá nhân", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  const { loi } = await searchParams;
  return (
    <div className="site-container py-10 md:py-14">
      <h1 className="mb-8 text-center font-display text-4xl md:text-5xl">Thông tin cá nhân</h1>
      <ProfilePanel error={loi} />
    </div>
  );
}
