import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Logo from "@/components/layout/Logo";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Đăng nhập quản trị", robots: { index: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/quan-tri");
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-sm">
        <Logo className="mb-8 justify-center" />
        <div className="rounded-xl border border-tide bg-abyss p-6">
          <h1 className="mb-1 text-lg font-semibold">Đăng nhập quản trị</h1>
          <p className="mb-6 text-sm text-fog">Dùng mật khẩu ADMIN_PASSWORD trong file .env.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
