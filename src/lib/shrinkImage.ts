/** Thu ảnh về cạnh dài tối đa 1280px, JPEG, dưới ~480 KB: đủ nét cho bài đăng mà vẫn lọt giới hạn 1 MB của Server Action. */
export async function shrinkImage(file: File, maxSide = 1280): Promise<Blob> {
  const bmp = await createImageBitmap(file).catch(() => {
    throw new Error("Không đọc được ảnh này.");
  });
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // ảnh PNG trong suốt không bị đen
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  for (const q of [0.82, 0.65, 0.5]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
    if (blob && blob.size <= 480_000) return blob;
  }
  throw new Error("Ảnh quá nặng, hãy chọn ảnh khác.");
}
