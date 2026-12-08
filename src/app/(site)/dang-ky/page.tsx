import type { Metadata } from "next";
import AuthPage from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Đăng ký", robots: { index: false } };

export default function Page() {
  return <AuthPage mode="dang-ky" />;
}
