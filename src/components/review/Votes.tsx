"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { getVotes, voteReview, type Votes } from "@/lib/reviews";

const Ctx = createContext<{ storyId: number; votes: Votes | null; set: (v: Votes) => void } | null>(null);

/** Bọc danh sách đánh giá: lấy một lần số like và phiếu của mình cho cả truyện. */
export function VotesProvider({ storyId, children }: { storyId: number; children: React.ReactNode }) {
  const [votes, set] = useState<Votes | null>(null);
  useEffect(() => {
    let alive = true;
    getVotes(storyId).then((v) => alive && set(v)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [storyId]);
  return <Ctx value={{ storyId, votes, set }}>{children}</Ctx>;
}

const thumb = "M7 10v11H3V10h4Zm2 11V10l4-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H9Z";

/** Like (có số) và dislike (không hiện số) cho đánh giá của người khác. */
export function VoteButtons({ authorId, initialLikes }: { authorId: number; initialLikes: number }) {
  const ctx = useContext(Ctx)!;
  const [error, setError] = useState("");
  const v = ctx.votes;
  if (v?.me === authorId) return initialLikes > 0 ? <Count n={v ? (v.likes[authorId] ?? 0) : initialLikes} /> : null;

  const likes = v ? (v.likes[authorId] ?? 0) : initialLikes;
  const mine = v?.mine[authorId]; // true = like, false = dislike, undefined = chưa chọn
  const loggedIn = v?.me != null;

  async function pick(liked: boolean) {
    if (!v) return;
    const next = mine === liked ? null : liked; // bấm lại cái đang chọn thì bỏ
    const prev = v;
    const delta = (next === true ? 1 : 0) - (mine === true ? 1 : 0);
    const mineNext = { ...v.mine };
    if (next === null) delete mineNext[authorId];
    else mineNext[authorId] = next;
    ctx.set({ ...v, likes: { ...v.likes, [authorId]: Math.max(0, likes + delta) }, mine: mineNext });
    setError("");
    const r = await voteReview(ctx.storyId, authorId, next).catch(() => ({ error: "Không gửi được, thử lại sau." }));
    if ("error" in r) {
      ctx.set(prev);
      setError(r.error);
    } else ctx.set({ ...prev, likes: { ...prev.likes, [authorId]: r.likes }, mine: mineNext });
  }

  const btn = (liked: boolean, label: string, count?: number) => {
    const on = mine === liked;
    const cls = `press inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs transition-colors ${on ? "bg-lantern/20 text-wisp" : "text-fog hover:bg-tide hover:text-bone"}`;
    const icon = (
      <svg viewBox="0 0 24 24" className={`size-4 ${liked ? "" : "rotate-180"}`} fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d={thumb} />
      </svg>
    );
    const body = (
      <>
        {icon}
        {count !== undefined && <span className="tabular-nums">{count}</span>}
      </>
    );
    return loggedIn || !v ? (
      <button type="button" disabled={!v} aria-pressed={on} aria-label={label} onClick={() => pick(liked)} className={cls}>
        {body}
      </button>
    ) : (
      <Link href="/dang-nhap" aria-label={`${label} (cần đăng nhập)`} title="Đăng nhập để bình chọn" className={cls}>
        {body}
      </Link>
    );
  };

  return (
    <div className="-ml-2.5 mt-1 flex items-center gap-1">
      {btn(true, "Thích đánh giá này", likes)}
      {btn(false, "Không thích đánh giá này")}
      {error && <span role="alert" className="text-xs text-ember">{error}</span>}
    </div>
  );
}

function Count({ n }: { n: number }) {
  return <p className="mt-1 text-xs text-fog">{n} lượt thích</p>;
}
