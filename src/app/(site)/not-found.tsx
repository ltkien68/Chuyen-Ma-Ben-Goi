import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="font-display text-6xl">Không tìm thấy</h1>
      <p className="mt-4 text-fog">Trang này không tồn tại hoặc truyện đã bị gỡ. Kiểm tra lại đường dẫn, hoặc quay về trang chủ.</p>
      <Link href="/" className="mt-6 inline-block rounded-md bg-lantern px-5 py-2.5 font-semibold text-white">Về trang chủ</Link>
    </div>
  );
}
