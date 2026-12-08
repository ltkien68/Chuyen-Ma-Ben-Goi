"use client";

import { useActionState, useRef, useState } from "react";
import StoryCover from "@/components/story/StoryCover";
import { saveStory, uploadCover, type FormState } from "@/lib/admin/actions";
import { slugify } from "@/lib/slug";
import CoverCropper from "./CoverCropper";
import { btnGhost, btnPrimary, field, hint, label } from "./ui";


type Kind = "cover" | "banner";
// Bìa dọc 3:4; banner ngang 16:7 đúng khung banner trên màn rộng.
const CROP: Record<Kind, { out: [number, number]; title: string; name: string }> = {
  cover: { out: [900, 1200], title: "Cắt ảnh bìa", name: "bia.webp" },
  banner: { out: [1600, 700], title: "Cắt ảnh banner", name: "banner.webp" },
};

type Story = {
  id: number;
  title: string;
  slug: string;
  summary: string;
  author: string;
  coverUrl: string | null;
  bannerUrl: string | null;
  featured: boolean;
  genres: { id: number }[];
};

export default function StoryForm({ story, genres }: { story?: Story; genres: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveStory, {});
  const [title, setTitle] = useState(story?.title ?? "");
  const [slug, setSlug] = useState(story?.slug ?? "");
  const [coverUrl, setCoverUrl] = useState(story?.coverUrl ?? "");
  const [bannerUrl, setBannerUrl] = useState(story?.bannerUrl ?? "");
  const [featured, setFeatured] = useState(story?.featured ?? false);
  const [upload, setUpload] = useState<{ kind?: Kind; busy?: boolean; error?: string; done?: boolean }>({});
  const picker = useRef<HTMLInputElement>(null);
  const pickKind = useRef<Kind>("cover");
  const [cropping, setCropping] = useState<{ file: File; kind: Kind } | null>(null);
  const checked = new Set(story?.genres.map((g) => g.id));
  const finalSlug = slugify(slug || title);

  const choose = (kind: Kind) => {
    pickKind.current = kind;
    picker.current?.click();
  };

  // Chỉ ảnh đã cắt (WebP, vài trăm KB) mới được gửi lên Cloudinary.
  async function uploadCropped(blob: Blob, kind: Kind) {
    setCropping(null);
    setUpload({ kind, busy: true });
    try {
      const fd = new FormData();
      fd.append("file", blob, CROP[kind].name);
      const res = await uploadCover(fd);
      if (res.url) (kind === "cover" ? setCoverUrl : setBannerUrl)(res.url);
      setUpload(res.url ? { kind, done: true } : { kind, error: res.error });
    } catch (e) {
      setUpload({ kind, error: e instanceof Error ? e.message : "Tải ảnh lên thất bại." });
    }
  }

  const status = (kind: Kind) =>
    upload.kind === kind && (
      <>
        {upload.error && <p role="alert" className="text-xs text-ember">{upload.error}</p>}
        {upload.done && <p role="status" className="text-xs text-wisp">Đã tải lên. Bấm lưu để dùng ảnh này.</p>}
      </>
    );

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
              <button type="button" disabled={upload.busy} onClick={() => choose("cover")} className={`${btnGhost} py-1.5 disabled:opacity-60`}>
                {upload.busy && upload.kind === "cover" ? "Đang tải ảnh lên…" : "Chọn ảnh từ máy"}
              </button>
              {status("cover")}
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

        <div className="rounded-lg border border-tide">
          <label className="flex cursor-pointer items-start gap-3 p-4">
            <input type="checkbox" name="featured" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="mt-0.5 size-4 accent-lantern" />
            <span>
              <span className="block text-sm font-medium">Hiện ở banner trang chủ</span>
              <span className="block text-xs text-fog">Banner hiện tối đa 5 truyện được bật, mới nhất trước.</span>
            </span>
          </label>
          {/* Ẩn khi tắt banner nhưng vẫn gửi link, để bật lại không mất ảnh đã cắt. */}
          <div hidden={!featured} className="space-y-3 border-t border-tide p-4">
            <div>
              <label htmlFor="bannerUrl" className={label}>Ảnh banner (ngang 16:7)</label>
              <input id="bannerUrl" name="bannerUrl" type="url" value={bannerUrl} onChange={(e) => setBannerUrl(e.target.value)} placeholder="https://… (để trống: dùng ảnh bìa)" className={field} />
              <p className={hint}>Dùng trên máy tính và máy tính bảng. Điện thoại vẫn hiện ảnh bìa dọc.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" disabled={upload.busy} onClick={() => choose("banner")} className={`${btnGhost} py-1.5 disabled:opacity-60`}>
                {upload.busy && upload.kind === "banner" ? "Đang tải ảnh lên…" : "Chọn ảnh banner từ máy"}
              </button>
              {status("banner")}
            </div>
            {/^https?:\/\//.test(bannerUrl) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bannerUrl} alt="Ảnh banner xem trước" className="aspect-[16/7] w-full rounded-md border border-tide object-cover" />
            )}
          </div>
        </div>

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
      <input ref={picker} type="file" accept="image/*" hidden onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setCropping({ file: f, kind: pickKind.current });
          e.target.value = ""; // chọn lại cùng file vẫn mở khung cắt
        }} />
      {cropping && (
        <CoverCropper
          file={cropping.file}
          out={CROP[cropping.kind].out}
          title={CROP[cropping.kind].title}
          onCancel={() => setCropping(null)}
          onDone={(b) => uploadCropped(b, cropping.kind)}
        />
      )}
    </form>
  );
}
