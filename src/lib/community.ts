"use server";

import { prisma } from "@/lib/db";
import { currentUser } from "@/lib/auth/session";
import { isAdmin } from "@/lib/admin/auth";
import { parseCloudinaryUrl, uploadToCloudinary } from "@/lib/admin/cloudinary";
import { findBanned } from "@/lib/banned";
import { isReaction, MAX_COMMENT, MAX_IMAGES, MAX_POST, type ReactionType } from "@/lib/reactions";
import { shownBadges } from "@/lib/ranking";
import type { Badge } from "@/lib/tags";

export type PostView = {
  id: number;
  authorId: number;
  author: string;
  avatar: string | null;
  tag: Badge | null; // danh hiệu đang hiện của tác giả
  content: string;
  images: string[];
  createdAt: string;
  comments: number;
  counts: Partial<Record<ReactionType, number>>;
  mine: ReactionType | null;
  approved: boolean; // false: chỉ chủ bài thấy, chờ quản trị duyệt
  byAdmin: boolean; // bài của quản trị: hiện logo và nhãn ADMIN
};
export type CommentView = {
  id: number;
  authorId: number;
  author: string;
  avatar: string | null;
  tag: Badge | null;
  content: string;
  createdAt: string;
  counts: Partial<Record<ReactionType, number>>;
  mine: ReactionType | null;
};
export type Feed = { posts: PostView[]; next: number | null; me: number | null };

const PAGE = 20;
const MAX_IMAGE_BYTES = 500_000; // ảnh đã thu nhỏ ở trình duyệt; Server Action mặc định chỉ nhận body 1 MB
const POSTS_PER_DAY = 20;
const COMMENTS_PER_DAY = 100;
const FOLDER = "chuyen-ma-ben-goi/cong-dong";
const DAY = 86_400_000;

async function bannedHit(text: string) {
  if (!text) return null;
  const words = (await prisma.bannedWord.findMany({ select: { word: true } })).map((w) => w.word);
  return findBanned(text, words);
}

/** Chỉ nhận ảnh do chính app này tải lên (đúng cloud và thư mục), không nhận URL tùy ý. */
function isOurImage(url: unknown) {
  if (typeof url !== "string" || url.length > 300) return false;
  try {
    const { cloud } = parseCloudinaryUrl(process.env.CLOUDINARY_URL);
    return url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`) && url.includes(`/${FOLDER}/`);
  } catch {
    return false;
  }
}

async function countsFor(postIds: number[]) {
  const rows = postIds.length
    ? await prisma.postReaction.groupBy({ by: ["postId", "type"], where: { postId: { in: postIds } }, _count: true })
    : [];
  const map = new Map<number, Partial<Record<ReactionType, number>>>();
  for (const r of rows) map.set(r.postId, { ...map.get(r.postId), [r.type]: r._count });
  return map;
}

/** Một trang bài mới nhất (id nhỏ hơn cursor). Bình luận chỉ đếm số, nội dung tải khi mở. */
export async function loadFeed(cursor: number | null): Promise<Feed> {
  const me = await currentUser(); // phiên quản trị không có tác dụng ở trang công khai
  const rows = await prisma.post.findMany({
    where: {
      ...(cursor && Number.isInteger(cursor) ? { id: { lt: cursor } } : {}),
      OR: [{ approved: true }, { authorId: me?.id ?? -1 }], // bài chưa duyệt chỉ chủ bài thấy
    },
    orderBy: { id: "desc" },
    take: PAGE + 1,
    select: {
      id: true,
      authorId: true,
      byAdmin: true,
      content: true,
      images: true,
      approved: true,
      createdAt: true,
      author: { select: { name: true, avatarUrl: true } },
      _count: { select: { comments: true } },
    },
  });
  const page = rows.slice(0, PAGE);
  const ids = page.map((p) => p.id);
  const [counts, badges, mine] = await Promise.all([
    countsFor(ids),
    shownBadges(page.flatMap((p) => (p.authorId ? [p.authorId] : []))),
    me && ids.length ? prisma.postReaction.findMany({ where: { userId: me.id, postId: { in: ids } }, select: { postId: true, type: true } }) : [],
  ]);
  const myType = new Map(mine.map((m) => [m.postId, m.type]));
  return {
    posts: page.map((p) => ({
      id: p.id,
      authorId: p.authorId ?? 0,
      author: p.author?.name ?? "ADMIN",
      avatar: p.author?.avatarUrl ?? null,
      tag: p.byAdmin || !p.authorId ? null : (badges.get(p.authorId) ?? null),
      byAdmin: p.byAdmin,
      content: p.content,
      images: p.images,
      createdAt: p.createdAt.toISOString(),
      comments: p._count.comments,
      counts: counts.get(p.id) ?? {},
      mine: myType.get(p.id) ?? null,
      approved: p.approved,
    })),
    next: rows.length > PAGE ? page[page.length - 1].id : null,
    me: me?.id ?? null,
  };
}

/** Tải một ảnh (đã thu nhỏ) cho bài sắp đăng. */
export async function uploadPostImage(fd: FormData): Promise<{ url?: string; error?: string }> {
  if (!(await currentUser())) return { error: "Hãy đăng nhập để đăng ảnh." };
  return uploadImage(fd);
}

/** Như uploadPostImage nhưng chỉ cho quản trị, dùng ở trang quản trị. */
export async function uploadAdminPostImage(fd: FormData): Promise<{ url?: string; error?: string }> {
  if (!(await isAdmin())) return { error: "Cần đăng nhập quản trị." };
  return uploadImage(fd);
}

async function uploadImage(fd: FormData): Promise<{ url?: string; error?: string }> {
  const file = fd.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/")) return { error: "Hãy chọn một file ảnh." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "Ảnh quá lớn." };
  try {
    return { url: await uploadToCloudinary(file, FOLDER) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Không tải được ảnh lên." };
  }
}

export async function createPost(content: string, images: string[]): Promise<{ post: PostView } | { error: string }> {
  const me = await currentUser();
  if (!me) return { error: "Hãy đăng nhập để đăng bài." };
  const text = String(content ?? "").normalize("NFC").trim();
  const imgs = Array.isArray(images) ? images : [];
  if (!text && imgs.length === 0) return { error: "Hãy viết gì đó hoặc thêm ảnh." };
  if (text.length > MAX_POST) return { error: `Bài tối đa ${MAX_POST} ký tự.` };
  if (imgs.length > MAX_IMAGES || !imgs.every(isOurImage)) return { error: `Tối đa ${MAX_IMAGES} ảnh.` };
  const hit = await bannedHit(text);
  if (hit) return { error: `Bài có từ không phù hợp ("${hit}"). Hãy sửa lại.` };
  const today = await prisma.post.count({ where: { authorId: me.id, createdAt: { gte: new Date(Date.now() - DAY) } } });
  if (today >= POSTS_PER_DAY) return { error: "Hôm nay bạn đăng khá nhiều rồi, hãy quay lại sau." };

  const p = await prisma.post.create({ data: { authorId: me.id, content: text, images: imgs } });
  const [u, badges] = await Promise.all([prisma.user.findUnique({ where: { id: me.id }, select: { name: true, avatarUrl: true } }), shownBadges([me.id])]);
  return {
    post: {
      id: p.id, authorId: me.id, author: u?.name ?? me.name, avatar: u?.avatarUrl ?? null, tag: badges.get(me.id) ?? null, byAdmin: false, content: text, images: imgs,
      createdAt: p.createdAt.toISOString(), comments: 0, counts: {}, mine: null, approved: false,
    },
  };
}

/** Quản trị đăng bài với tên ADMIN, tự duyệt. Chỉ gọi từ trang quản trị; đăng ở trang Cộng đồng luôn là tài khoản người đọc. */
export async function createAdminPost(content: string, images: string[]): Promise<{ post: PostView } | { error: string }> {
  if (!(await isAdmin())) return { error: "Cần đăng nhập quản trị." };
  const text = String(content ?? "").normalize("NFC").trim();
  const imgs = Array.isArray(images) ? images : [];
  if (!text && imgs.length === 0) return { error: "Hãy viết gì đó hoặc thêm ảnh." };
  if (text.length > MAX_POST) return { error: `Bài tối đa ${MAX_POST} ký tự.` };
  if (imgs.length > MAX_IMAGES || !imgs.every(isOurImage)) return { error: `Tối đa ${MAX_IMAGES} ảnh.` };
  const p = await prisma.post.create({ data: { byAdmin: true, approved: true, content: text, images: imgs } });
  return { post: { id: p.id, authorId: 0, author: "ADMIN", avatar: null, tag: null, byAdmin: true, content: text, images: imgs, createdAt: p.createdAt.toISOString(), comments: 0, counts: {}, mine: null, approved: true } };
}

/** Thả cảm xúc; type = null để bỏ. Trả về số đếm mới của bài. */
export async function react(postId: number, type: ReactionType | null): Promise<{ counts: Partial<Record<ReactionType, number>> } | { error: string }> {
  const me = await currentUser();
  if (!me) return { error: "Hãy đăng nhập để thả cảm xúc." };
  if (!Number.isInteger(postId) || (type !== null && !isReaction(type))) return { error: "Yêu cầu không hợp lệ." };
  if (!(await prisma.post.findFirst({ where: { id: postId, approved: true }, select: { id: true } }))) return { error: "Bài không còn." };
  if (type === null) await prisma.postReaction.deleteMany({ where: { userId: me.id, postId } });
  else await prisma.postReaction.upsert({ where: { userId_postId: { userId: me.id, postId } }, create: { userId: me.id, postId, type }, update: { type } });
  return { counts: (await countsFor([postId])).get(postId) ?? {} };
}

/** 50 bình luận mới nhất của bài, cũ trước mới sau. */
export async function getComments(postId: number): Promise<CommentView[]> {
  if (!Number.isInteger(postId)) return [];
  const me = await currentUser();
  const rows = await prisma.comment.findMany({
    where: { postId },
    orderBy: { id: "desc" },
    take: 50, // shortcut: chưa phân trang bình luận, thêm "Xem thêm" khi một bài có nhiều bình luận
    select: { id: true, authorId: true, content: true, createdAt: true, author: { select: { name: true, avatarUrl: true } } },
  });
  const ids = rows.map((c) => c.id);
  const [badges, grouped, mine] = await Promise.all([
    shownBadges(rows.map((c) => c.authorId)),
    ids.length ? prisma.commentReaction.groupBy({ by: ["commentId", "type"], where: { commentId: { in: ids } }, _count: true }) : [],
    me && ids.length ? prisma.commentReaction.findMany({ where: { userId: me.id, commentId: { in: ids } }, select: { commentId: true, type: true } }) : [],
  ]);
  const counts = new Map<number, Partial<Record<ReactionType, number>>>();
  for (const g of grouped) counts.set(g.commentId, { ...counts.get(g.commentId), [g.type]: g._count });
  const myType = new Map(mine.map((m) => [m.commentId, m.type]));
  return rows.reverse().map((c) => ({
    id: c.id, authorId: c.authorId, author: c.author.name, avatar: c.author.avatarUrl, tag: badges.get(c.authorId) ?? null, content: c.content, createdAt: c.createdAt.toISOString(),
    counts: counts.get(c.id) ?? {}, mine: myType.get(c.id) ?? null,
  }));
}

/** Thả cảm xúc cho bình luận; type = null để bỏ. Trả về số đếm mới. */
export async function reactComment(commentId: number, type: ReactionType | null): Promise<{ counts: Partial<Record<ReactionType, number>> } | { error: string }> {
  const me = await currentUser();
  if (!me) return { error: "Hãy đăng nhập để thả cảm xúc." };
  if (!Number.isInteger(commentId) || (type !== null && !isReaction(type))) return { error: "Yêu cầu không hợp lệ." };
  if (!(await prisma.comment.findFirst({ where: { id: commentId, post: { approved: true } }, select: { id: true } }))) return { error: "Bình luận không còn." };
  if (type === null) await prisma.commentReaction.deleteMany({ where: { userId: me.id, commentId } });
  else await prisma.commentReaction.upsert({ where: { userId_commentId: { userId: me.id, commentId } }, create: { userId: me.id, commentId, type }, update: { type } });
  const rows = await prisma.commentReaction.groupBy({ by: ["type"], where: { commentId }, _count: true });
  return { counts: Object.fromEntries(rows.map((r) => [r.type, r._count])) };
}

export async function addComment(postId: number, content: string): Promise<{ comment: CommentView } | { error: string }> {
  const me = await currentUser();
  if (!me) return { error: "Hãy đăng nhập để bình luận." };
  const text = String(content ?? "").normalize("NFC").trim();
  if (!Number.isInteger(postId)) return { error: "Bài không còn." };
  if (!text) return { error: "Hãy viết bình luận." };
  if (text.length > MAX_COMMENT) return { error: `Bình luận tối đa ${MAX_COMMENT} ký tự.` };
  const hit = await bannedHit(text);
  if (hit) return { error: `Bình luận có từ không phù hợp ("${hit}"). Hãy sửa lại.` };
  const today = await prisma.comment.count({ where: { authorId: me.id, createdAt: { gte: new Date(Date.now() - DAY) } } });
  if (today >= COMMENTS_PER_DAY) return { error: "Hôm nay bạn bình luận khá nhiều rồi, hãy quay lại sau." };
  if (!(await prisma.post.findFirst({ where: { id: postId, approved: true }, select: { id: true } }))) return { error: "Bài không còn." };

  const c = await prisma.comment.create({ data: { postId, authorId: me.id, content: text } });
  const [u, badges] = await Promise.all([prisma.user.findUnique({ where: { id: me.id }, select: { name: true, avatarUrl: true } }), shownBadges([me.id])]);
  return { comment: { id: c.id, authorId: me.id, author: u?.name ?? me.name, avatar: u?.avatarUrl ?? null, tag: badges.get(me.id) ?? null, content: text, createdAt: c.createdAt.toISOString(), counts: {}, mine: null } };
}

/** Chỉ chủ bình luận tự xóa được. Quản trị xóa trong trang quản trị (removeComment). */
export async function deleteComment(id: number): Promise<{ ok: true } | { error: string }> {
  const me = await currentUser();
  if (!Number.isInteger(id) || !me) return { error: "Không xóa được." };
  const r = await prisma.comment.deleteMany({ where: { id, authorId: me.id } });
  return r.count ? { ok: true } : { error: "Không xóa được." };
}
