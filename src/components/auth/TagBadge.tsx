/** Tag (danh hiệu) gắn cạnh tên người dùng. */
export default function TagBadge({ tag, className = "" }: { tag: string; className?: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border border-wisp/40 bg-wisp/10 px-2 py-0.5 text-[11px] font-medium leading-tight text-wisp ${className}`}>
      {tag}
    </span>
  );
}
