"use client";

import { useActionState } from "react";
import { replyReview, type ReplyState } from "@/lib/admin/actions";
import { btnPrimary, field } from "./ui";

/** Ô trả lời đánh giá. Gửi trống để xóa phản hồi cũ. */
export default function ReplyForm({ storyId, authorId, current }: { storyId: number; authorId: number; current: string }) {
  const [state, action, pending] = useActionState<ReplyState, FormData>(replyReview.bind(null, storyId, authorId), {});
  return (
    <form action={action} className="mt-2 space-y-2">
      <label htmlFor={`reply-${storyId}-${authorId}`} className="sr-only">Phản hồi của ADMIN</label>
      <textarea id={`reply-${storyId}-${authorId}`} name="reply" rows={2} maxLength={1000} defaultValue={current} placeholder="Phản hồi với tư cách ADMIN…" className={field} />
      <div className="flex items-center gap-3">
        <button disabled={pending} className={btnPrimary}>{pending ? "Đang gửi…" : current ? "Cập nhật phản hồi" : "Gửi phản hồi"}</button>
        {state.error && <p role="alert" className="text-sm text-ember">{state.error}</p>}
        {state.ok && <p role="status" className="text-sm text-wisp">{state.ok}</p>}
      </div>
    </form>
  );
}
