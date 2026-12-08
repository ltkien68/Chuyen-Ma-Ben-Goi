"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getMyReview, type MyReview as Mine } from "@/lib/reviews";
import ReviewForm from "./ReviewForm";

/* Trang truyện được cache chung cho mọi người, nên đánh giá của bạn lấy ở trình duyệt (giống AccountMenu). */
export default function MyReview({ storyId }: { storyId: number }) {
  const router = useRouter();
  const [mine, setMine] = useState<Mine | null | undefined | "loading">("loading");

  useEffect(() => {
    if (!document.cookie.split("; ").includes("nd_on=1")) return setMine(undefined);
    getMyReview(storyId).then(setMine).catch(() => setMine(undefined));
  }, [storyId]);

  if (mine === "loading") return <div className="h-40" aria-hidden="true" />;

  if (mine === undefined)
    return (
      <p className="text-sm text-fog">
        <Link href="/dang-nhap" className="font-medium text-wisp hover:underline">Đăng nhập</Link> để đánh giá truyện này.
      </p>
    );

  return (
    <div className="space-y-3">
      <h3 className="font-semibold">{mine ? "Đánh giá của bạn" : "Viết đánh giá"}</h3>
      {mine?.rejected && (
        <p role="alert" className="rounded-md border border-ember/40 bg-ember/10 px-3 py-2 text-sm text-ember">
          Đánh giá trước của bạn bị từ chối vì có từ không phù hợp. Hãy sửa cảm nghĩ rồi gửi lại.
        </p>
      )}
      <ReviewForm storyId={storyId} initial={mine} onSaved={() => { getMyReview(storyId).then(setMine); router.refresh(); }} />
    </div>
  );
}
