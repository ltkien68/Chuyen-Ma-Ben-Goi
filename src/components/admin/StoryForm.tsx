"use client";

import { useActionState, useRef, useState } from "react";
import StoryCover from "@/components/story/StoryCover";
import { saveStory, uploadCover, type FormState } from "@/lib/admin/actions";
import { slugify } from "@/lib/slug";
import CoverCropper from "./CoverCropper";
import { btnGhost, btnPrimary, field, hint, label } from "./ui";


type Story = {
  id: number;
  title: string;
  slug: string;
  summary: string;
  author: string;
  coverUrl: string | null;
  featured: boolean;
  genres: { id: number }[];
};

export default function StoryForm({ story, genres }: { story?: Story; genres: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveStory, {});
  const [title, setTitle] = useState(story?.title ?? "");
  const [slug, setSlug] = useState(story?.slug ?? "");
  const [coverUrl, setCoverUrl] = useState(story?.coverUrl ?? "");
  const [upload, setUpload] = useState<{ busy?: boolean; error?: string; done?: boolean }>({});
  const picker = useRef<HTMLInputElement>(null);
  const [cropping, setCropping] = useState<File | null>(null);
  const checked = new Set(story?.genres.map((g) => g.id));
  const finalSlug = slugify(slug || title);

  // Ảnh đã cắt (WebP 900x1200, khoảng 100KB) mới được gửi lên Cloudinary.
  async function uploadCropped(blob: Blob) {
    setCropping(null);
    setUpload({ busy: true });
    try {
      const fd = new FormData();
      fd.append("file", blob, "bia.webp");
      const res = await uploadCover(fd);
      if (res.url) setCoverUrl(res.url);
      setUpload(res.url ? { done: true } : { error: res.error });
    } catch (e) {
      setUpload({ error: e instanceof Error ? e.message : "Tải ảnh lên thất bại." });
    }
  }

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_14rem]">
      {story && <input type="hidden" name="id" value={story.id} />}

      <div className="space-y-6">
        <div>
          <label htmlFor="title" className={label}>Tiêu đề</label>
          <input id="title" name="title" required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} className={`${field} text-lg sm:text-base`} />
        </div>

        <div>
          <label htmlFor="slug" className={label}>Đường dẫn</label>
          <input id="slug" name="slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Để trống: tự tạo từ tiêu đề" className={field} />
          <p className={hint}>
            Trang truyện sẽ ở <span className="text-bone">/truyen/{finalSlug || "…"}</span>
            {story && story.slug !== finalSlug && <span className="text-ember"> (đổi đường dẫn thì link cũ sẽ không vào được)</span>}
          </p>
        </div>

        <div>
          <label htmlFor="summary" className={label}>Tóm tắt</label>
          <textarea id="summary" name="summary" required rows={4} defaultValue={story?.summary} className={`${field} resize-y leading-relaxed`} />
          <p className={hint}>Hiện ở banner, trang truyện và kết quả Google. Hai, ba câu là đủ.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="author" className={label}>Tác giả</label>
            <input id="author" name="author" defaultValue={story?.author ?? "Chuyện Ma Bên Gối"} className={field} />
          </div>
          <div>
            <label htmlFor="coverUrl" className={label}>Link ảnh bìa</label>
            <input id="coverUrl" name="coverUrl" type="url" value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="https://… (không bắt buộc)" className={field} />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <input ref={picker} type="file" accept="image/*" hidden onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setCropping(f);
                  e.target.value = ""; // chọn lại cùng file vẫn mở khung cắt
                }} />
              <button type="button" disabled={upload.busy} onClick={() => picker.current?.click()} className={`${btnGhost} py-1.5 disabled:opacity-60`}>
                {upload.busy ? "Đang tải ảnh lên…" : "Chọn ảnh từ máy"}
              </button>
              {upload.error && <p role="alert" className="text-xs text-ember">{upload.error}</p>}
              {upload.done && <p role="status" className="text-xs text-wisp">Đã tải lên. Bấm lưu để dùng ảnh này.</p>}
            </div>
          </div>
        </div>

        <fieldset>
          <legend className={label}>Thể loại</legend>
          <div className="flex flex-wrap gap-2">
            {genres.map((g) => (
              <label key={g.id} className="cursor-pointer">
                <input type="checkbox" name="genres" value={g.id} defaultChecked={checked.has(g.id)} className="peer sr-only" />
                <span className="block rounded-full border border-tide px-3 py-1.5 text-sm text-fog peer-checked:border-wisp peer-checked:bg-lantern/15 peer-checked:text-wisp peer-focus-visible:outline-2 peer-focus-visible:outline-wisp">
                  {g.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-tide p-4">
          <input type="checkbox" name="featured" defaultChecked={story?.featured} className="mt-0.5 size-4 accent-lantern" />
          <span>
            <span className="block text-sm font-medium">Hiện ở banner trang chủ</span>
            <span className="block text-xs text-fog">Banner hiện tối đa 5 truyện được bật, mới nhất trước.</span>
          </span>
        </label>

        <div className="flex items-center gap-4">
          <button disabled={pending || upload.busy} className={btnPrimary}>
            {pending ? "Đang lưu…" : story ? "Lưu thay đổi" : "Tạo truyện"}
          </button>
          {state.error && <p role="alert" className="text-sm text-ember">{state.error}</p>}
          {state.saved && !pending && <p role="status" className="text-sm text-wisp">Đã lưu thay đổi.</p>}
        </div>
      </div>

      {/* Bìa xem trước, đổi ngay khi gõ tiêu đề hoặc dán link ảnh */}
      <div className="order-first lg:order-none">
        <p className={label}>Bìa xem trước</p>
        <div className="aspect-[3/4] w-40 overflow-hidden rounded-lg border border-tide lg:sticky lg:top-10 lg:w-full">
          <StoryCover id={story?.id ?? 1} title={title || "Tiêu đề truyện"} coverUrl={/^https?:\/\//.test(coverUrl) ? coverUrl : null} />
        </div>
      </div>
      {cropping && <CoverCropper file={cropping} onCancel={() => setCropping(null)} onDone={uploadCropped} />}
    </form>
  );
}
