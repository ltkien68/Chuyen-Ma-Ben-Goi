"use client";

import Link from "next/link";
import { useState } from "react";
import { loadFeed, type Feed, type PostView } from "@/lib/community";
import Composer from "./Composer";
import PostCard from "./PostCard";

export default function CommunityFeed({ initial }: { initial: Feed }) {
  const [posts, setPosts] = useState<PostView[]>(initial.posts);
  const [next, setNext] = useState(initial.next);
  const [busy, setBusy] = useState(false);

  async function more() {
    if (busy || next === null) return;
    setBusy(true);
    const f = await loadFeed(next).catch(() => null);
    setBusy(false);
    if (!f) return;
    setPosts((p) => [...p, ...f.posts.filter((x) => !p.some((y) => y.id === x.id))]);
    setNext(f.next);
  }

  return (
    <div>
      {initial.me != null || initial.admin ? (
        <Composer onPosted={(p) => setPosts((list) => [p, ...list])} />
      ) : (
        <p className="rounded-xl border border-tide bg-abyss p-4 text-sm text-fog">
          <Link href="/dang-nhap" className="text-wisp hover:underline">Đăng nhập</Link> để đăng bài, thả cảm xúc và bình luận.
        </p>
      )}
      {posts.length === 0 ? (
        <p className="mt-10 text-center text-sm text-fog">Chưa có bài nào. Hãy là người kể chuyện đầu tiên.</p>
      ) : (
        <div className="mt-2 divide-y divide-tide">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} me={initial.me} admin={initial.admin} onDeleted={(id) => setPosts((l) => l.filter((x) => x.id !== id))} />
          ))}
        </div>
      )}
      {next !== null && (
        <button type="button" onClick={more} disabled={busy} className="press mx-auto mt-4 block rounded-full border border-tide px-6 py-2 text-sm text-bone hover:border-wisp hover:text-wisp disabled:opacity-60">
          {busy ? "Đang tải…" : "Xem thêm"}
        </button>
      )}
    </div>
  );
}
