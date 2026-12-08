/* Ngọn lửa streak: FxEmoji (Mozilla, CC BY 4.0), lấy từ svgrepo.com/svg/400230/fire, bỏ 2 tia lửa rời.
   lit = false: hôm nay chưa đọc, lửa xám. */
export default function Fire({ lit = true, className = "size-5" }: { lit?: boolean; className?: string }) {
  return (
    <svg viewBox="60 0 400 512" aria-hidden="true" className={`${className} shrink-0 ${lit ? "" : "opacity-60 grayscale"}`}>
      <path fill="#FF8F1F" d="M266.91 500.44c-168.738 0-213.822-175.898-193.443-291.147c.887-5.016 7.462-6.461 10.327-2.249c8.872 13.04 16.767 31.875 29.848 30.24c19.661-2.458 33.282-175.946 149.807-224.761c3.698-1.549 7.567 1.39 7.161 5.378c-5.762 56.533 28.181 137.468 88.316 137.468c34.472 0 58.058-27.512 69.844-55.142c3.58-8.393 15.843-7.335 17.896 1.556c21.031 91.082 77.25 398.657-179.756 398.657z" />
      <path fill="#FFB636" d="M207.756 330.827c3.968-3.334 9.992-1.046 10.893 4.058c2.108 11.943 9.04 32.468 31.778 32.468c27.352 0 45.914-75.264 50.782-97.399c.801-3.642 4.35-6.115 8.004-5.372c68.355 13.898 101.59 235.858-48.703 235.858c-109.412 0-84.625-142.839-52.754-169.613z" />
      <path fill="#FFD469" d="M323.176 348.596c-2.563-10.69-11.755 14.14-10.6 24.254c1.155 10.113 16.731 1.322 10.6-24.254z" />
    </svg>
  );
}

/** Lửa + số ngày. */
export function StreakCount({ n, lit, className = "" }: { n: number; lit: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${lit ? "text-orange-300" : "text-fog"} ${className}`}>
      <Fire lit={lit} className="size-5" />
      {n}
    </span>
  );
}
