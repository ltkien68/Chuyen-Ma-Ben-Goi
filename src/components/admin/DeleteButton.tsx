"use client";

import { useTransition } from "react";

/** Nút xóa có hỏi xác nhận. `action` là server action đã gắn sẵn tham số. */
export default function DeleteButton({ action, confirmText, children, className = "" }: {
  action: () => Promise<void>;
  confirmText: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => confirm(confirmText) && start(() => action())}
      className={`text-ember hover:underline disabled:opacity-50 ${className}`}
    >
      {pending ? "Đang xóa…" : children}
    </button>
  );
}
