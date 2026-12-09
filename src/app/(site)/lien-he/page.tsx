import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/layout/Legal";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Liên hệ" };

const SUBJECT = "Gửi truyện đến Chuyện Ma Bên Gối";
const BODY = `Tên muốn hiển thị (hoặc ghi "ẩn danh"):

Tiêu đề truyện:

Nội dung câu chuyện:

Tôi xác nhận mình từ đủ 18 tuổi, câu chuyện là trải nghiệm hoặc sáng tác của chính tôi, và tôi đồng ý với Điều khoản dịch vụ.`;

export default function ContactPage() {
  const href = CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(BODY)}` : undefined;
  return (
    <LegalPage title="Liên hệ">
      <Section title="Gửi truyện của bạn">
        <p>
          Bạn từng trải qua hoặc nghe kể một chuyện lạ? Hãy gửi cho Chuyện Ma Bên Gối. Nút bên dưới mở sẵn thư với tiêu đề và mẫu nội dung, bạn chỉ cần điền và gửi.
        </p>
        <p>
          Truyện được chọn sẽ được biên soạn lại trước khi đăng. Việc gửi truyện đồng nghĩa với việc bạn đồng ý với mục 3.6 của <Link href="/dieu-khoan" className="text-wisp hover:underline">Điều khoản dịch vụ</Link>.
        </p>
        <a
          href={href}
          aria-disabled={!href}
          className={`inline-flex h-11 items-center rounded-full px-6 text-sm font-semibold text-white ${href ? "press bg-lantern hover:brightness-110" : "cursor-not-allowed bg-tide opacity-60"}`}
        >
          {href ? "Soạn email" : "Chưa có địa chỉ email"}
        </a>
      </Section>
      <Section title="Việc khác">
        <p>Yêu cầu gỡ nội dung, xem hoặc xóa dữ liệu cá nhân và các thắc mắc khác cũng gửi về cùng địa chỉ email này.</p>
      </Section>
    </LegalPage>
  );
}
