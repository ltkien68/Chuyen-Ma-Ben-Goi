"use client";

import Link from "next/link";
import { useState } from "react";
import Avatar from "@/components/auth/Avatar";
import { addComment, deleteComment, deletePost, getComments, react, reactComment, type CommentView, type PostView } from "@/lib/community";
import { MAX_COMMENT, type ReactionType } from "@/lib/reactions";
import Reactions from "./Reactions";

// Giờ tương đối; thẻ <time> có suppressHydrationWarning vì máy chủ và trình duyệt lệch múi giờ/đồng hồ.
function ago(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "vừa xong";
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
}
const Time = ({ iso }: { iso: string }) => <time dateTime={iso} suppressHydrationWarning className="text-xs text-fog">{ago(iso)}</time>;

// Cloudinary tự chọn định dạng; thêm w_900 để không tải ảnh to hơn khung hiển thị.
const sized = (u: string) => u.replace("/f_auto,q_auto/", "/f_auto,q_auto,w_900/");

function CommentRow({ c, me, admin, onRemove }: { c: CommentView; me: number | null; admin: boolean; onRemove: (id: number) => void }) {
  const [counts, setCounts] = useState(c.counts);
  const [mine, setMine] = useState<ReactionType | null>(c.mine);

  async function pick(type: ReactionType) {
    const next = mine === type ? null : type;
    const prev = { counts, mine };
    const n = { ...counts };
    if (mine) n[mine] = Math.max(0, (n[mine] ?? 1) - 1);
    if (next) n[next] = (n[next] ?? 0) + 1;
    setCounts(n);
    setMine(next);
    const r = await reactComment(c.id, next).catch(() => ({ error: "x" }));
    if ("error" in r) {
      setCounts(prev.counts);
      setMine(prev.mine);
    } else setCounts(r.counts);
  }

  return (
    <div className="flex gap-2.5">
      <Avatar name={c.author} url={c.avatar} className="size-7 text-xs" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-xs">
          <span className="truncate text-sm font-medium">{c.author}</span>
          <Time iso={c.createdAt} />
          {(admin || c.authorId === me) && (
            <button type="button" onClick={() => onRemove(c.id)} className="ml-auto text-fog hover:text-ember">Xóa</button>
          )}
        </p>
        <p className="whitespace-pre-line break-words text-sm text-bone/85">{c.content}</p>
        <div className="-ml-2.5 mt-0.5">
          <Reactions counts={counts} mine={mine} loggedIn={me != null} onPick={pick} />
        </div>
      </div>
    </div>
  );
}

export default function PostCard({ post, me, admin, onDeleted }: { post: PostView; me: number | null; admin: boolean; onDeleted: (id: number) => void }) {
  const [counts, setCounts] = useState(post.counts);
  const [mine, setMine] = useState<ReactionType | null>(post.mine);
  const [total, setTotal] = useState(post.comments);
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<CommentView[] | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function pick(type: ReactionType) {
    if (me == null) return;
    const next = mine === type ? null : type;
    const prev = { counts, mine };
    const c = { ...counts };
    if (mine) c[mine] = Math.max(0, (c[mine] ?? 1) - 1);
    if (next) c[next] = (c[next] ?? 0) + 1;
    setCounts(c);
    setMine(next);
    setError("");
    const r = await react(post.id, next).catch(() => ({ error: "Không gửi được, thử lại sau." }));
    if ("error" in r) {
      setCounts(prev.counts);
      setMine(prev.mine);
      setError(r.error);
    } else setCounts(r.counts);
  }

  async function toggleComments() {
    const o = !open;
    setOpen(o);
    if (o && comments === null) setComments(await getComments(post.id).catch(() => []));
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !draft.trim()) return;
    setBusy(true);
    setError("");
    const r = await addComment(post.id, draft).catch(() => ({ error: "Không gửi được, thử lại sau." }));
    setBusy(false);
    if ("error" in r) return setError(r.error);
    setComments((c) => [...(c ?? []), r.comment]);
    setTotal((t) => t + 1);
    setDraft("");
  }

  async function removeComment(id: number) {
    if (!confirm("Xóa bình luận này?")) return;
    const r = await deleteComment(id).catch(() => ({ error: "x" }));
    if ("ok" in r) {
      setComments((c) => (c ?? []).filter((x) => x.id !== id));
      setTotal((t) => Math.max(0, t - 1));
    }
  }

  async function removePost() {
    if (!confirm("Xóa bài này? Bình luận và cảm xúc của bài cũng mất.")) return;
    const r = await deletePost(post.id).catch(() => ({ error: "x" }));
    if ("ok" in r) onDeleted(post.id);
  }

  return (
    <article className="py-5">
      <div className="flex gap-3">
        {post.byAdmin ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/logo.png" alt="" width={36} height={36} className="size-9 shrink-0 rounded-full" />
        ) : (
          <Avatar name={post.author} url={post.avatar} className="size-9 text-sm" />
        )}
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm">
            {post.byAdmin ? (
              <span className="rounded bg-lantern px-1.5 py-0.5 text-xs font-bold tracking-wide text-white">ADMIN</span>
            ) : (
              <span className="truncate font-medium">{post.author}</span>
            )}
            <Time iso={post.createdAt} />
            {(admin || post.authorId === me) && (
              <button type="button" onClick={removePost} className="ml-auto text-xs text-fog hover:text-ember">Xóa</button>
            )}
          </p>
          {post.content && <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-bone/90">{post.content}</p>}
          {post.images.length > 0 && (
            <div className={`mt-3 grid gap-2 ${post.images.length > 1 ? "grid-cols-2" : ""}`}>
              {post.images.map((u) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={u} src={sized(u)} alt="" loading="lazy" className={`w-full rounded-lg border border-tide object-cover ${post.images.length > 1 ? "aspect-square" : "max-h-96"}`} />
              ))}
            </div>
          )}

          {!post.approved && <p className="mt-3 rounded-md bg-tide px-3 py-2 text-xs text-fog">Bài đang chờ quản trị duyệt, chỉ mình bạn thấy. Duyệt xong mọi người mới thấy và thả cảm xúc, bình luận được.</p>}
          <div className={`-ml-2 mt-2 flex flex-wrap items-center gap-1 ${post.approved ? "" : "hidden"}`}>
            <Reactions counts={counts} mine={mine} loggedIn={me != null} onPick={pick} />
            <button type="button" aria-expanded={open} onClick={toggleComments} className="press ml-1 inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs text-fog hover:bg-tide hover:text-bone">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 5h16v11H9l-5 4V5Z" />
              </svg>
              {total > 0 ? `${total} bình luận` : "Bình luận"}
            </button>
          </div>
          {error && <p role="alert" className="mt-1 text-xs text-ember">{error}</p>}

          {open && (
            <div className="mt-3 space-y-3 border-l border-tide pl-4">
              {comments === null ? (
                <p className="text-xs text-fog">Đang tải…</p>
              ) : (
                comments.map((c) => <CommentRow key={c.id} c={c} me={me} admin={admin} onRemove={removeComment} />)
              )}
              {me == null ? (
                <p className="text-xs text-fog"><Link href="/dang-nhap" className="text-wisp hover:underline">Đăng nhập</Link> để bình luận.</p>
              ) : (
                <form onSubmit={send} className="flex gap-2">
                  <label htmlFor={`c-${post.id}`} className="sr-only">Bình luận</label>
                  <input id={`c-${post.id}`} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={MAX_COMMENT} placeholder="Viết bình luận…" autoComplete="off"
                    className="min-w-0 flex-1 rounded-full border border-tide bg-ink px-4 py-2 text-base text-bone placeholder:text-fog/70 focus:border-wisp focus:outline-none sm:text-sm" />
                  <button disabled={busy || !draft.trim()} className="press rounded-full bg-lantern px-4 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">Gửi</button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
