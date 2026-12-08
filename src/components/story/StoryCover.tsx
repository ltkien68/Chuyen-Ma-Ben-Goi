/* Ảnh bìa truyện. Khi chưa có ảnh thì tự dựng bìa chữ, mỗi truyện một sắc xanh riêng. */
export default function StoryCover({
  id,
  title,
  coverUrl,
  className = "",
  large = false,
  bare = false,
}: {
  id: number;
  title: string;
  coverUrl: string | null;
  className?: string;
  large?: boolean;
  bare?: boolean; // chỉ nền + chữ cái lớn, tiêu đề do nơi dùng tự hiển thị
}) {
  if (coverUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={coverUrl} alt={title} loading="lazy" className={`size-full object-cover ${className}`} />;
  }
  const hue = 205 + ((id * 37) % 40); // 205–245: dải xanh lam → xanh chàm
  return (
    <div
      role="img"
      aria-label={title}
      className={`relative flex size-full items-end overflow-hidden p-4 ${className}`}
      style={{
        background: `radial-gradient(120% 80% at 30% 10%, hsl(${hue} 70% 22%) 0%, hsl(${hue} 60% 9%) 55%, #04070d 100%)`,
      }}
    >
      <span
        aria-hidden="true"
        className={`absolute -right-4 -top-6 font-display leading-none text-white/5 ${large ? "text-[22rem]" : "text-[12rem]"}`}
      >
        {title.charAt(0)}
      </span>
      {!bare && <span
        aria-hidden="true"
        className={`relative font-display leading-[0.95] text-bone [text-wrap:balance] ${large ? "text-5xl md:text-7xl" : "text-3xl"}`}
      >
        {title}
      </span>}
    </div>
  );
}
