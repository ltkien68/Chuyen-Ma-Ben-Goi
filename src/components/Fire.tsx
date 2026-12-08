/* Ngọn lửa streak, lấy từ svgrepo.com/svg/127832/flame (SVG Repo License), đã bỏ hình tròn nền.
   lit = false: hôm nay chưa đọc, lửa xám. */
export default function Fire({ lit = true, className = "size-5" }: { lit?: boolean; className?: string }) {
  return (
    <svg viewBox="115 42 245 404" aria-hidden="true" className={`${className} shrink-0 ${lit ? "" : "opacity-60 grayscale"}`}>
      <path fill="#E17A2D" d="M186.141,168.802c18.63-48.445,15.042-121.667,15.042-121.667s49.541,20.759,83.744,77.761c32.149,53.578,1.777,133.398,1.777,133.398c23.685-23.693,32.464-47.382,33.268-75.827c26.608,42.473,47.165,91.146,47.165,140.398c0,60.938-55.412,110.285-123.837,110.318c-68.396-0.037-123.837-49.38-123.837-110.318C119.463,263.555,164.173,225.931,186.141,168.802z" />
      <path fill="#F4E028" opacity="0.8" d="M210.455,272.583c10.222-29.384,8.258-73.791,8.258-73.791s98.12,74.674,91.131,167.227c-2.791,36.856-30.424,66.888-68.01,66.91c-37.556-0.022-68.003-29.949-68.003-66.91C173.835,330.049,198.388,307.232,210.455,272.583z" />
      <path fill="#FFFFFF" opacity="0.8" d="M222.017,330.072c6.481-18.619,5.231-46.753,5.231-46.753s62.169,47.318,57.743,105.963c-1.77,23.349-19.278,42.372-43.09,42.39c-23.794-0.019-43.09-18.978-43.09-42.39C198.815,366.483,214.38,352.025,222.017,330.072z" />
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
