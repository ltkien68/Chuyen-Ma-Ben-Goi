import { redirect } from "next/navigation";
import AuthForm from "./AuthForm";
import { btnGhost } from "@/components/admin/ui";
import { enabledProviders, providerLabel } from "@/lib/auth/oauth";
import { readUser } from "@/lib/auth/session";

// Mã lỗi do /api/oauth/.../callback gửi về qua ?loi=
const OAUTH_ERRORS: Record<string, string> = {
  huy: "Bạn đã hủy đăng nhập.",
  "het-han": "Phiên đăng nhập đã hết hạn. Hãy bấm lại nút đăng nhập.",
  "khong-email": "Tài khoản này không có email đã xác minh. Hãy đăng ký bằng email và mật khẩu.",
  "da-co-mat-khau": "Email này đã đăng ký bằng mật khẩu. Hãy đăng nhập bằng mật khẩu.",
  "ben-khac": "Email này đã đăng ký bằng cách khác (Google hoặc Facebook). Hãy dùng đúng nút đó.",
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
              <a key={p} href={`/api/oauth/${p}`} className={`${btnGhost} block w-full text-center`}>
                Tiếp tục với {providerLabel(p)}
              </a>
            ))}
            <p className="text-center text-xs text-fog">hoặc dùng email</p>
          </div>
        )}
        <AuthForm mode={mode} />
      </div>
    </div>
  );
}
