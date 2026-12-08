"use client";

import { useActionState, useEffect, useRef } from "react";
import { addBannedWord, type WordState } from "@/lib/admin/actions";
import { btnPrimary, field } from "./ui";

export default function BannedWordForm() {
  const [state, action, pending] = useActionState<WordState, FormData>(addBannedWord, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className="space-y-2">
      <label htmlFor="word" className="sr-only">Từ hoặc cụm từ nhạy cảm</label>
      <div className="flex gap-2">
        <input id="word" name="word" required maxLength={50} placeholder="Từ hoặc cụm từ" autoComplete="off" className={field} />
        <button disabled={pending} className={`${btnPrimary} shrink-0`}>{pending ? "Đang thêm…" : "Thêm"}</button>
      </div>
      {state.error && <p role="alert" className="text-sm text-ember">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-wisp">{state.ok}</p>}
    </form>
  );
}
