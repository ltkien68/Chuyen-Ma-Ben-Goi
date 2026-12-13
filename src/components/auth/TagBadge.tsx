import type { CSSProperties } from "react";
import { tagColor } from "@/lib/colors";
import type { Badge } from "@/lib/tags";

// Ký hiệu đứng trước tên, theo mốc.
const MARKS = ["", "✦", "✦", "❖", "♛"];

/** Danh hiệu gắn cạnh tên người dùng: mỗi thể loại một màu, mốc càng cao hiệu ứng càng rực (.rank-* ở globals.css). */
export default function TagBadge({ badge, className = "" }: { badge: Badge; className?: string }) {
  const mark = MARKS[badge.level - 1];
  return (
    <span className={`rank rank-${badge.level} ${className}`} style={{ "--rank": tagColor(badge.base) } as CSSProperties}>
      {mark && <span aria-hidden className="rank-mark">{mark}</span>}
      <span className="rank-name">{badge.name}</span>
    </span>
  );
}
