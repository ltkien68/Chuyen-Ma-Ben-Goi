"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPost, uploadPostImage, type PostView } from "@/lib/community";
import { MAX_IMAGES, MAX_POST } from "@/lib/reactions";
import { shrinkImage } from "@/lib/shrinkImage";

type Pick = { blob: Blob; preview: string };

/** Ô đăng bài: chữ là chính, thêm được tối đa 2 ảnh (thu nhỏ ở trình duyệt rồi mới tải lên). */
type Upload = (fd: FormData) => Promise<{ url?: string; error?: string }>;
type Create = (content: string, images: string[]) => Promise<{ post: PostView } | { error: string }>;

// Mặc định đăng bằng tài khoản người đọc; trang quản trị truyền hàm của quản trị. Không có onPosted thì tải lại trang.
export default function Composer({ onPosted, create = createPost, upload = uploadPostImage }: { onPosted?: (p: PostView) => void; create?: Create; upload?: Upload }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [picks, setPicks] = useState<Pick[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  async function addFiles(list: FileList | null) {
    setError("");
    const room = MAX_IMAGES - picks.length;
    const files = Array.from(list ?? []).filter((f) => f.type.startsWith("image/")).slice(0, room);
    try {
      const done = await Promise.all(files.map(async (f) => {
        const blob = await shrinkImage(f);
        return { blob, preview: URL.createObjectURL(blob) };
      }));
      setPicks((p) => [...p, ...done]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không đọc được ảnh.");
    }
    if (file.current) file.current.value = "";
  }

  function removePick(preview: string) {
    URL.revokeObjectURL(preview);
    setPicks((p) => p.filter((x) => x.preview !== preview)); // theo preview và dạng hàm: bấm liên tiếp không dùng danh sách cũ
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const urls: string[] = [];
      for (const p of picks) {
        const fd = new FormData();
        fd.append("file", p.blob, "anh.jpg");
        const r = await upload(fd);
        if (!r.url) throw new Error(r.error ?? "Không tải được ảnh lên.");
        urls.push(r.url);
      }
      const r = await create(text, urls);
      if ("error" in r) throw new Error(r.error);
      picks.forEach((p) => URL.revokeObjectURL(p.preview));
      setText("");
      setPicks([]);
      if (onPosted) onPosted(r.post);
      else router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đăng được, thử lại sau.");
    } finally {
      setBusy(false);
    }
  }

  const empty = !text.trim() && picks.length === 0;
  return (
    <form onSubmit={submit} className="rounded-xl border border-tide bg-abyss p-4">
      <label htmlFor="post-text" className="sr-only">Nội dung bài đăng</label>
      <textarea
        id="post-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_POST}
        rows={3}
        placeholder="Bạn đang nghĩ gì? Kể một chuyện lạ vừa gặp…"
        className="w-full resize-none bg-transparent text-base leading-relaxed text-bone placeholder:text-fog/70 focus:outline-none sm:text-sm"
      />
      {picks.length > 0 && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {picks.map((p) => (
            <div key={p.preview} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-tide">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt="" className="size-full object-cover" />
              <button type="button" onClick={() => removePick(p.preview)} aria-label="Bỏ ảnh này" className="press absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-ink/80 text-bone hover:bg-ink">
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 flex items-center gap-3 border-t border-tide pt-3">
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
        <button
          type="button"
          disabled={picks.length >= MAX_IMAGES || busy}
          onClick={() => file.current?.click()}
          aria-label="Thêm ảnh"
          title={`Thêm ảnh (tối đa ${MAX_IMAGES})`}
          className="press grid size-9 place-items-center rounded-full text-fog hover:bg-tide hover:text-bone disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <circle cx="9" cy="10" r="1.6" />
            <path d="m4 18 5-5 4 4 3-3 4 4" strokeLinecap="round" />
          </svg>
        </button>
        <span className={`ml-auto text-xs tabular-nums ${text.length > MAX_POST - 50 ? "text-ember" : "text-fog"}`}>{text.length}/{MAX_POST}</span>
        <button disabled={busy || empty} className="press rounded-full bg-lantern px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
          {busy ? "Đang đăng…" : "Đăng"}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-ember">{error}</p>}
    </form>
  );
}
