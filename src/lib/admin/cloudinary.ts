import { createHash } from "node:crypto";

const FOLDER = "chuyen-ma-ben-goi/bia";

/* Tải ảnh lên Cloudinary bằng REST API có ký (không cần cài SDK).
   CLOUDINARY_URL lấy ở Cloudinary Dashboard, dạng cloudinary://<api_key>:<api_secret>@<cloud_name>. */
const BAD_ENV =
  'CLOUDINARY_URL trong .env sai dạng. Cần đúng: CLOUDINARY_URL="cloudinary://api_key:api_secret@cloud_name" (thay cả dấu < >, không lặp lại "CLOUDINARY_URL=" bên trong dấu ngoặc kép).';

/** Đọc CLOUDINARY_URL, chịu được kiểu dán nguyên dòng từ Dashboard ("CLOUDINARY_URL=cloudinary://...") hoặc thừa ngoặc. */
export function parseCloudinaryUrl(value: string | undefined) {
  const raw = (value ?? "")
    .trim()
    .replace(/^CLOUDINARY_URL\s*=\s*/, "")
    .replace(/^["']|["']$/g, "");
  if (!raw) throw new Error("Chưa đặt CLOUDINARY_URL trong file .env.");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(BAD_ENV);
  }
  const key = decodeURIComponent(url.username);
  const secret = decodeURIComponent(url.password);
  const cloud = url.hostname;
  if (url.protocol !== "cloudinary:" || !key || !secret || !cloud) throw new Error(BAD_ENV);
  return { key, secret, cloud };
}

export async function uploadToCloudinary(file: Blob, folder = FOLDER): Promise<string> {
  const { key, secret, cloud } = parseCloudinaryUrl(process.env.CLOUDINARY_URL);

  const timestamp = Math.floor(Date.now() / 1000).toString();
  // Chữ ký = sha1 của các tham số xếp theo abc + api_secret (theo tài liệu Cloudinary).
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");

  const body = new FormData();
  body.append("file", file);
  body.append("folder", folder);
  body.append("timestamp", timestamp);
  body.append("api_key", key);
  body.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !json.secure_url) throw new Error(`Cloudinary từ chối: ${json.error?.message ?? res.status}`);

  // f_auto,q_auto: Cloudinary tự chọn định dạng và chất lượng hợp với từng trình duyệt khi hiển thị.
  return json.secure_url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
}
