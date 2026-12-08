import Link from "next/link";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-display text-2xl leading-none text-bone ${className}`}>
      {/* Trăng khuyết: dấu nhận diện của site */}
      <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-wisp" aria-hidden="true">
        <path fill="currentColor" d="M14.5 2.5A9.5 9.5 0 1 0 21.5 17 8 8 0 0 1 14.5 2.5Z" />
      </svg>
      <span>Chuyện Ma Bên Gối</span>
    </Link>
  );
}
