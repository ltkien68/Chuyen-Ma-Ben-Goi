import { redirect } from "next/navigation";
import AuthForm from "./AuthForm";
import GoogleWord from "./GoogleWord";
import { btnGhost } from "@/components/admin/ui";
import { enabledProviders, providerLabel } from "@/lib/auth/oauth";
import { readUser } from "@/lib/auth/session";

// Mã lỗi do /api/oauth/.../callback gửi về qua ?loi=
const OAUTH_ERRORS: Record<string, string> = {
  huy: "Bạn đã hủy đăng nhập.",
  "het-han": "Phiên đăng nhập đã hết hạn. Hãy bấm lại nút đăng nhập.",
  "chua-lien-ket": "Chưa có tài khoản nào dùng Google này. Đã có tài khoản thì đăng nhập bằng mật khẩu rồi liên kết trong trang tài khoản; chưa có thì bấm Đăng ký.",
  "that-bai": "Không đăng nhập được. Hãy thử lại sau.",
};

export default async function AuthPage({ mode, error }: { mode: "dang-nhap" | "dang-ky"; error?: string }) {
  if (await readUser()) redirect("/");
  const isRegister = mode === "dang-ky";
  const providers = enabledProviders();
  return (
    <div className="site-container grid place-items-center py-16">
      <div className="w-full max-w-sm rounded-xl border border-tide bg-abyss p-6">
        <h1 className="mb-1 text-lg font-semibold">{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</h1>
        <p className="mb-6 text-sm text-fog">
          {isRegister ? "Một tài khoản để đọc truyện trên mọi thiết bị." : "Chào mừng bạn quay lại."}
        </p>
        {error && Object.hasOwn(OAUTH_ERRORS, error) && (
          <p role="alert" className="mb-5 text-sm text-ember">{OAUTH_ERRORS[error]}</p>
        )}
        {providers.length > 0 && (
          <div className="mb-5 space-y-3">
            {providers.map((p) => (
              // Thẻ <a> thường, không dùng <Link>: đây là route chuyển hướng, không được tải trước.
              <a key={p} href={`/api/oauth/${p}${isRegister ? "?dang-ky=1" : ""}`}className={`${btnGhost} block w-full text-center`}>
                {/* Bọc trong một span: nút là flex nên khoảng trắng giữa hai phần tử con sẽ mất */}
                <span>{isRegister ? "Đăng ký" : "Tiếp tục"} với {p === "google" ? <GoogleWord /> : providerLabel(p)}</span>
              </a>
            ))}
            <p className="text-center text-xs text-fog">hoặc dùng mật khẩu</p>
          </div>
        )}
        <AuthForm mode={mode} />
      </div>
    </div>
  );
}
