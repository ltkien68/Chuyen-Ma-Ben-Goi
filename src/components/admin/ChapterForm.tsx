"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveChapter, type FormState } from "@/lib/admin/actions";
import { readMinutes, wordCount } from "@/lib/reading";
import { btnGhost, btnPrimary } from "./ui";

type Props = {
  storyId: number;
  storyTitle: string;
  number: number;
  chapter?: { id: number; title: string; content: string };
};

/** Ô soạn chương dùng đúng font và cột chữ của trang đọc, để thấy trước truyện sẽ hiện ra thế nào. */
export default function ChapterForm({
  storyId,
  storyTitle,
  number,
  chapter,
}: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveChapter,
    {},
  );
  const [content, setContent] = useState(chapter?.content ?? "");
  const words = wordCount(content);
  const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim()).length;

  return (
    <form action={action}>
      <input type="hidden" name="storyId" value={storyId} />
      {chapter && <input type="hidden" name="id" value={chapter.id} />}

      <div className="mx-auto max-w-[36rem] rounded-xl border border-tide bg-ink px-5 pb-10 pt-8 sm:px-10">
        <p className="text-sm text-fog">
          {storyTitle}, phần {number}
        </p>
        <label htmlFor="title" className="sr-only">
          Tên chương
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={chapter?.title}
          placeholder="Tên chương"
          className="mt-1 w-full bg-transparent font-display text-4xl leading-tight text-bone placeholder:text-fog/50 focus:outline-none"
        />
        <label htmlFor="content" className="sr-only">
          Nội dung chương
        </label>
        <textarea
          id="content"
          name="content"
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={
            "Dán hoặc gõ nội dung chương ở đây.\n\nĐể một dòng trống giữa hai đoạn văn."
          }
          className="mt-8 min-h-[60vh] w-full resize-none bg-transparent font-read text-[18px] leading-[1.8] text-bone [field-sizing:content] placeholder:text-fog/50 focus:outline-none"
        />
      </div>

      {/* Thanh lưu bám đáy màn hình, luôn thấy số chữ và nút lưu khi chương dài */}
      <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-tide bg-abyss/95 px-4 py-3 backdrop-blur lg:-mx-10 lg:px-10">
        <div className="mx-auto flex max-w-[36rem] flex-wrap items-center gap-x-4 gap-y-2">
          <p className="mr-auto text-sm text-fog" aria-live="polite">
            {words.toLocaleString("vi-VN")} chữ, {paragraphs} đoạn, ~
            {words ? readMinutes(content) : 0} phút đọc
          </p>
          {state.error && (
            <p
              role="alert"
              className="w-full text-sm text-ember sm:order-first sm:w-auto"
            >
              {state.error}
            </p>
          )}
          <Link href={`/quan-tri/truyen/${storyId}`} className={btnGhost}>
            Hủy
          </Link>
          <button disabled={pending} className={btnPrimary}>
            {pending ? "Đang lưu…" : chapter ? "Lưu chương" : "Thêm chương"}
          </button>
        </div>
      </div>
    </form>
  );
}
