import type { Metadata } from "next";
import AuthPage from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Đăng ký", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  return <AuthPage mode="dang-ky" error={(await searchParams).loi} />;
}
