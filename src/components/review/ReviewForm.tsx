"use client";

import { useState, useTransition } from "react";
import { btnPrimary, field } from "@/components/admin/ui";
import { saveReview, type MyReview, type ReviewState } from "@/lib/reviews";
import Stars from "./Stars";

const HALVES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/* Chọn sao bước 0.5: 10 radio ẩn phủ lên 5 ngôi sao, mỗi nửa ngôi sao là một radio.
   Bàn phím: Tab vào nhóm rồi dùng phím mũi tên. */
function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset className="flex items-center gap-3">
      <legend className="sr-only">Số sao</legend>
      <span className="relative inline-flex rounded-md has-focus-visible:outline-2 has-focus-visible:outline-wisp" onMouseLeave={() => setHover(0)}>
        <Stars value={shown / 2} size="size-9" label={false} />
        <span className="absolute inset-0 grid grid-cols-10">
          {HALVES.map((h) => (
            <label key={h} className="cursor-pointer" onMouseEnter={() => setHover(h)}>
              <input type="radio" name="sao" value={h} checked={value === h} onChange={() => onChange(h)} className="sr-only" />
              <span className="sr-only">{h / 2} sao</span>
            </label>
          ))}
        </span>
      </span>
      <span className="w-14 text-sm tabular-nums text-fog" aria-hidden="true">{shown ? `${shown / 2} / 5` : "Chọn sao"}</span>
    </fieldset>
  );
}

/** Form đánh giá: sao bắt buộc, cảm nghĩ không bắt buộc. */
export default function ReviewForm({ storyId, initial, onSaved }: { storyId: number; initial?: MyReview | null; onSaved?: () => void }) {
  const [stars, setStars] = useState(initial?.stars ?? 0);
  const [content, setContent] = useState(initial?.content ?? "");
  const [state, setState] = useState<ReviewState>({});
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stars) return setState({ error: "Hãy chọn số sao." });
    start(async () => {
      const r = await saveReview(storyId, stars, content);
      setState(r);
      if (r.ok) onSaved?.();
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <StarInput value={stars} onChange={(v) => { setStars(v); setState({}); }} />
      <div>
        <label htmlFor={`cam-nghi-${storyId}`} className="sr-only">Cảm nghĩ (không bắt buộc)</label>
        <textarea
          id={`cam-nghi-${storyId}`}
          value={content}
          onChange={(e) => { setContent(e.target.value); setState({}); }}
          maxLength={1000}
          rows={3}
          placeholder="Cảm nghĩ của bạn (không bắt buộc)"
          className={`${field} resize-y`}
        />
      </div>
      {state.error && <p role="alert" className="text-sm text-ember">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-wisp">{state.ok}</p>}
      <button disabled={pending} className={btnPrimary}>{pending ? "Đang gửi…" : initial ? "Cập nhật đánh giá" : "Gửi đánh giá"}</button>
    </form>
  );
}
