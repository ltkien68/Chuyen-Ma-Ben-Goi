import type { Metadata } from "next";
import AuthPage from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  return <AuthPage mode="dang-nhap" error={(await searchParams).loi} />;
}
