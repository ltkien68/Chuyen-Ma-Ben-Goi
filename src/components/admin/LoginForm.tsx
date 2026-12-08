"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/lib/admin/actions";
import { btnPrimary, field, label } from "./ui";

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="password" className={label}>Mật khẩu quản trị</label>
        <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" className={field} />
      </div>
      {state.error && <p role="alert" className="text-sm text-ember">{state.error}</p>}
      <button disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Đang kiểm tra…" : "Đăng nhập"}
      </button>
    </form>
  );
}
