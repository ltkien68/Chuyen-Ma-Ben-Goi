"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { findBanned, normalizeWord } from "@/lib/banned";
import { endUserSession } from "@/lib/auth/session";
import { recount } from "@/lib/ratings";
import { slugify } from "@/lib/slug";
import { checkPassword, endSession, requireAdmin, startSession } from "./auth";
import { uploadToCloudinary } from "./cloudinary";

export type FormState = { error?: string; saved?: boolean };

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const toId = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};
// Trang công khai được cache 5 phút; xóa cache toàn site để thay đổi hiện ngay.
const refreshSite = () => revalidatePath("/", "layout");

/* ---------- Chấm đỏ báo mục mới ---------- */

/** Bấm vào mục có chấm đỏ: ghi giờ đã xem, chỉ mục mới hơn mốc này mới đếm lại. */
export async function markSeen(kind: "reviews" | "posts") {
  await requireAdmin();
  if (kind !== "reviews" && kind !== "posts") return;
  (await cookies()).set(`qt_seen_${kind}`, String(Date.now()), { httpOnly: true, sameSite: "lax", path: "/quan-tri", maxAge: 365 * 24 * 3600 });
}

/* ---------- Đăng nhập ---------- */

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  if (!process.env.ADMIN_PASSWORD) return { error: "Chưa đặt ADMIN_PASSWORD trong file .env." };
  if (!checkPassword(String(fd.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 800)); // làm chậm việc dò mật khẩu
    return { error: "Sai mật khẩu. Kiểm tra lại ADMIN_PASSWORD trong file .env." };
  }
  await endUserSession(); // vào quản trị thì thoát tài khoản người đọc: trang web công khai chỉ còn là khách
  await startSession();
  redirect("/quan-tri");
}

export async function logout() {
  await endSession();
  redirect("/quan-tri/dang-nhap");
}

/* ---------- Ảnh bìa ---------- */

// Ảnh đã được thu nhỏ trên trình duyệt; giới hạn ở đây chặn ai gửi thẳng file lớn.
const MAX_COVER_BYTES = 900_000;

export async function uploadCover(fd: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/")) return { error: "Chỉ nhận file ảnh." };
  if (file.size > MAX_COVER_BYTES) return { error: "Ảnh vẫn quá lớn sau khi thu nhỏ (tối đa 900KB)." };
  try {
    return { url: await uploadToCloudinary(file) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Tải ảnh lên thất bại." };
  }
}

/* ---------- Truyện ---------- */

export async function saveStory(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = toId(fd.get("id"));
  const title = text(fd, "title");
  const summary = text(fd, "summary");
  const author = text(fd, "author") || "Chuyện Ma Bên Gối";
  const coverUrl = text(fd, "coverUrl") || null;
  const bannerUrl = text(fd, "bannerUrl") || null;
  const slug = slugify(text(fd, "slug") || title);
  const featured = fd.get("featured") === "on";
  const genreIds = fd.getAll("genres").map(toId).filter((n): n is number => n !== null);

  if (!title) return { error: "Nhập tiêu đề truyện." };
  if (title.length > 200) return { error: "Tiêu đề dài quá 200 ký tự." };
  if (!summary) return { error: "Nhập tóm tắt để người đọc biết truyện nói về gì." };
  if (!slug) return { error: "Đường dẫn phải có ít nhất một chữ cái hoặc số." };
  if (coverUrl && !/^https?:\/\/\S+$/i.test(coverUrl)) return { error: "Link ảnh bìa phải bắt đầu bằng http:// hoặc https://" };
  if (bannerUrl && !/^https?:\/\/\S+$/i.test(bannerUrl)) return { error: "Link ảnh banner phải bắt đầu bằng http:// hoặc https://" };

  const data = { title, summary, author, coverUrl, bannerUrl, slug, featured };
  const genres = genreIds.map((gid) => ({ id: gid }));
  let savedId: number;
  try {
    const story = id
      ? await prisma.story.update({ where: { id }, data: { ...data, genres: { set: genres } } })
      : await prisma.story.create({ data: { ...data, genres: { connect: genres } } });
    savedId = story.id;
    // Thể loại mới: tính luôn các chương người đọc đã đọc. Thể loại bị gỡ thì giữ nguyên số liệu cũ.
    if (id && genreIds.length)
      await prisma.$executeRaw`INSERT INTO "GenreRead" ("userId", "chapterId", "genreId")
        SELECT cr."userId", cr."chapterId", g.id FROM "ChapterRead" cr
        JOIN "Chapter" c ON c.id = cr."chapterId" AND c."storyId" = ${savedId}
        CROSS JOIN "Genre" g WHERE g.id IN (${Prisma.join(genreIds)})
        ON CONFLICT DO NOTHING`;
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return { error: `Đường dẫn "${slug}" đã có truyện khác dùng. Đổi đường dẫn hoặc tiêu đề.` };
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025")
      return { error: "Truyện này không còn tồn tại, có thể đã bị xóa." };
    throw e;
  }
  refreshSite();
  if (!id) redirect(`/quan-tri/truyen/${savedId}`); // truyện mới: sang trang sửa để thêm chương
  return { saved: true };
}

export async function deleteStory(id: number) {
  await requireAdmin();
  const storyId = toId(id);
  if (storyId) await prisma.story.deleteMany({ where: { id: storyId } }); // chương bị xóa theo (onDelete: Cascade)
  refreshSite();
  redirect("/quan-tri");
}

/* ---------- Chương ---------- */

export async function saveChapter(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const storyId = toId(fd.get("storyId"));
  const id = toId(fd.get("id"));
  const title = text(fd, "title");
  const content = String(fd.get("content") ?? "").replace(/\r\n/g, "\n").trim();

  if (!storyId) return { error: "Thiếu truyện của chương này." };
  if (!title) return { error: "Nhập tên chương." };
  if (!content) return { error: "Chương chưa có nội dung." };

  if (id) {
    const { count } = await prisma.chapter.updateMany({ where: { id, storyId }, data: { title, content } });
    if (!count) return { error: "Chương này không còn tồn tại, có thể đã bị xóa." };
  } else {
    const last = await prisma.chapter.findFirst({ where: { storyId }, orderBy: { number: "desc" }, select: { number: true } });
    await prisma.chapter.create({ data: { storyId, title, content, number: (last?.number ?? 0) + 1 } });
    // Có chương mới thì truyện được tính là vừa cập nhật.
    await prisma.story.update({ where: { id: storyId }, data: { updatedAt: new Date() } });
  }
  refreshSite();
  redirect(`/quan-tri/truyen/${storyId}`);
}

export async function deleteChapter(storyId: number, chapterId: number) {
  await requireAdmin();
  const sid = toId(storyId);
  const cid = toId(chapterId);
  const removed = sid && cid ? await prisma.chapter.findFirst({ where: { id: cid, storyId: sid } }) : null;
  if (removed) {
    // Dồn số các chương phía sau lên 1 để không bị hổng (Phần 1, Phần 3...).
    // Tăng dần từng chương để không đụng ràng buộc unique (storyId, number).
    const after = await prisma.chapter.findMany({
      where: { storyId: removed.storyId, number: { gt: removed.number } },
      orderBy: { number: "asc" },
      select: { id: true, number: true },
    });
    await prisma.$transaction([
      prisma.chapter.delete({ where: { id: removed.id } }),
      ...after.map((c) => prisma.chapter.update({ where: { id: c.id }, data: { number: c.number - 1 } })),
    ]);
  }
  refreshSite();
  redirect(`/quan-tri/truyen/${sid ?? ""}`);
}

/* ---------- Từ nhạy cảm trong đánh giá ---------- */

export type WordState = { error?: string; ok?: string };

/** Thêm từ cấm. Đánh giá đang hiện mà có từ này thì bị từ chối (không xóa): ẩn đi, không tính điểm, người viết được mời viết lại. */
export async function addBannedWord(_: WordState, fd: FormData): Promise<WordState> {
  await requireAdmin();
  const word = normalizeWord(text(fd, "word"));
  if (!word || word.length > 50) return { error: "Nhập một từ hoặc cụm từ, tối đa 50 ký tự." };
  await prisma.bannedWord.upsert({ where: { word }, create: { word }, update: {} });

  // ILIKE lọc thô trong database, findBanned kiểm lại cho đúng nguyên từ.
  const found = await prisma.review.findMany({
    where: { rejected: false, content: { contains: word, mode: "insensitive" } },
    select: { userId: true, storyId: true, content: true },
  });
  const hits = found.filter((r) => r.content && findBanned(r.content, [word]));
  if (hits.length) {
    await prisma.$transaction(
      hits.map((r) => prisma.review.update({ where: { userId_storyId: { userId: r.userId, storyId: r.storyId } }, data: { rejected: true } })),
    );
    for (const id of new Set(hits.map((r) => r.storyId))) await recount(id);
    refreshSite();
  }
  revalidatePath("/quan-tri/danh-gia");
  return { ok: hits.length ? `Đã thêm “${word}” và từ chối ${hits.length} đánh giá đang có từ này.` : `Đã thêm “${word}”.` };
}

export async function removeBannedWord(id: number) {
  await requireAdmin();
  const wid = toId(id);
  if (wid) await prisma.bannedWord.deleteMany({ where: { id: wid } });
  revalidatePath("/quan-tri/danh-gia");
}

/* ---------- Phản hồi đánh giá ---------- */

export type ReplyState = { error?: string; ok?: string };

/** Quản trị phản hồi một đánh giá (hiện dưới tên ADMIN). Để trống thì xóa phản hồi. */
export async function replyReview(storyId: number, authorId: number, _: ReplyState, fd: FormData): Promise<ReplyState> {
  await requireAdmin();
  const sid = toId(storyId);
  const uid = toId(authorId);
  const reply = text(fd, "reply").normalize("NFC");
  if (!sid || !uid) return { error: "Đánh giá không tồn tại." };
  if (reply.length > 1000) return { error: "Phản hồi tối đa 1000 ký tự." };
  const r = await prisma.review.updateMany({
    where: { userId: uid, storyId: sid },
    data: { reply: reply || null, repliedAt: reply ? new Date() : null },
  });
  if (!r.count) return { error: "Đánh giá không tồn tại." };
  const story = await prisma.story.findUnique({ where: { id: sid }, select: { slug: true } });
  if (story) revalidatePath(`/truyen/${story.slug}`);
  revalidatePath("/quan-tri/danh-gia");
  return { ok: reply ? "Đã gửi phản hồi." : "Đã xóa phản hồi." };
}

/* ---------- Cộng đồng: duyệt bài, xóa bình luận ---------- */

/** Duyệt bài: từ giờ mọi người thấy, thả cảm xúc và bình luận được. */
export async function approvePost(id: number) {
  await requireAdmin();
  const pid = toId(id);
  if (pid) await prisma.post.updateMany({ where: { id: pid }, data: { approved: true } });
  revalidatePath("/quan-tri/cong-dong");
}

/** Từ chối (xóa) bài, kèm bình luận và cảm xúc nếu có. Ảnh trên Cloudinary vẫn còn. */
export async function rejectPost(id: number) {
  await requireAdmin();
  const pid = toId(id);
  if (pid) await prisma.post.deleteMany({ where: { id: pid } });
  revalidatePath("/quan-tri/cong-dong");
}

export async function removeComment(id: number) {
  await requireAdmin();
  const cid = toId(id);
  if (cid) await prisma.comment.deleteMany({ where: { id: cid } });
  revalidatePath("/quan-tri/cong-dong");
}
