import { tagColor } from "@/lib/colors";

/** Tag (danh hiệu) gắn cạnh tên người dùng, mỗi tag một màu. */
export default function TagBadge({ tag, className = "" }: { tag: string; className?: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium leading-tight ${tagColor(tag)} ${className}`}>
      {tag}
    </span>
  );
}
