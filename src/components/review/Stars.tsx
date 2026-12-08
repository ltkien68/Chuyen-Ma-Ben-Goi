export const STAR = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z";

const Row = ({ size }: { size: string }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <svg key={i} viewBox="0 0 24 24" className={`${size} shrink-0`} aria-hidden="true">
        <path fill="currentColor" d={STAR} />
      </svg>
    ))}
  </>
);

/** 5 ngôi sao tô theo value (0–5, lẻ được): lớp sao vàng phủ lên lớp sao mờ, cắt theo phần trăm. */
export default function Stars({ value, size = "size-4", label = true }: { value: number; size?: string; label?: boolean }) {
  return (
    <span className="relative inline-flex align-middle" {...(label ? { role: "img", "aria-label": `${value} trên 5 sao` } : { "aria-hidden": true })}>
      <span className="flex text-tide">
        <Row size={size} />
      </span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden text-amber-400" style={{ width: `${(value / 5) * 100}%` }}>
        <Row size={size} />
      </span>
    </span>
  );
}
