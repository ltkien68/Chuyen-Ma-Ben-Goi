/** Ảnh đại diện tròn. Chưa có ảnh thì hiện chữ cái đầu của tên trên nền xanh. */
export default function Avatar({ name, url, className = "size-9 text-sm" }: { name: string; url: string | null; className?: string }) {
  if (url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />;
  const letter = Array.from(name.trim())[0]?.toLocaleUpperCase("vi") ?? "?"; // Array.from để không cắt đôi ký tự ghép
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-lantern font-semibold text-white ${className}`}>
      {letter}
    </span>
  );
}
