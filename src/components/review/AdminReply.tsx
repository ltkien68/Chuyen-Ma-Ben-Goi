/** Phản hồi của quản trị dưới một đánh giá: logo app thay avatar, tên ADMIN nổi bật. */
export default function AdminReply({ reply, at }: { reply: string; at: Date | null }) {
  return (
    <div className="mt-3 flex gap-3 rounded-lg border border-lantern/30 bg-abyss p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" width={28} height={28} className="size-7 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm">
          <span className="rounded bg-lantern px-1.5 py-0.5 text-xs font-bold tracking-wide text-white">ADMIN</span>
          {at && <span className="text-xs text-fog">{at.toLocaleDateString("vi-VN")}</span>}
        </p>
        <p className="mt-1 whitespace-pre-line break-words text-sm text-bone/90">{reply}</p>
      </div>
    </div>
  );
}
