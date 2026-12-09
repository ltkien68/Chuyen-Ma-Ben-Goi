import Link from "next/link";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-display text-[17px] leading-none text-bone ${className}`}>
      {/* Con ma đọc truyện: dấu nhận diện của site (cùng ảnh với favicon src/app/icon.png) */}
      <img src="/logo.png" alt="" width={24} height={24} className="size-6 shrink-0 rounded-full" />
      <span>Chuyện Ma Bên Gối</span>
    </Link>
  );
}
