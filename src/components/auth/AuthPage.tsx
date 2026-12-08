import { redirect } from "next/navigation";
import AuthForm from "./AuthForm";
import { readUser } from "@/lib/auth/session";

export default async function AuthPage({ mode }: { mode: "dang-nhap" | "dang-ky" }) {
  if (await readUser()) redirect("/");
  const isRegister = mode === "dang-ky";
  return (
    <div className="site-container grid place-items-center py-16">
      <div className="w-full max-w-sm rounded-xl border border-tide bg-abyss p-6">
        <h1 className="mb-1 text-lg font-semibold">{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</h1>
        <p className="mb-6 text-sm text-fog">
          {isRegister ? "Một tài khoản để đọc truyện trên mọi thiết bị." : "Chào mừng bạn quay lại."}
        </p>
        <AuthForm mode={mode} />
      </div>
    </div>
  );
}
