"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthState } from "@/lib/auth/actions";
import { btnPrimary, field, hint, label } from "@/components/admin/ui";

export default function AuthForm({ mode }: { mode: "dang-nhap" | "dang-ky" }) {
  const isRegister = mode === "dang-ky";
  const [state, action, pending] = useActionState<AuthState, FormData>(isRegister ? register : login, {});

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="username" className={label}>{isRegister ? "Tên đăng nhập" : "Tên đăng nhập hoặc email"}</label>
        <input
          id="username"
          name="username"
          required
          autoFocus
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          autoComplete="username"
          defaultValue={state.username}
          className={field}
        />
        {isRegister && <p className={hint}>5 đến 30 ký tự, có cả chữ thường và số. Không hoa, không dấu, không cách, không ký tự đặc biệt.</p>}
      </div>
      {isRegister && (
        <div>
          <label htmlFor="name" className={label}>Tên hiển thị</label>
          <input id="name" name="name" minLength={2} maxLength={40} autoComplete="nickname" defaultValue={state.name} className={field} />
          <p className={hint}>Không bắt buộc. Bỏ trống thì dùng tên đăng nhập.</p>
        </div>
      )}
      <div>
        <label htmlFor="password" className={label}>Mật khẩu</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={isRegister ? 8 : undefined}
          maxLength={128}
          autoComplete={isRegister ? "new-password" : "current-password"}
          className={field}
        />
        {isRegister && <p className={hint}>Ít nhất 8 ký tự.</p>}
      </div>
      {isRegister && (
        <div>
          <label htmlFor="confirm" className={label}>Nhập lại mật khẩu</label>
          <input id="confirm" name="confirm" type="password" required maxLength={128} autoComplete="new-password" className={field} />
        </div>
      )}

      {state.error && <p role="alert" className="text-sm text-ember">{state.error}</p>}

      <button disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Đang xử lý…" : isRegister ? "Tạo tài khoản" : "Đăng nhập"}
      </button>

      <p className="text-center text-sm text-fog">
        {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
        <Link href={isRegister ? "/dang-nhap" : "/dang-ky"} className="text-wisp hover:underline">
          {isRegister ? "Đăng nhập" : "Đăng ký"}
        </Link>
      </p>
    </form>
  );
}
