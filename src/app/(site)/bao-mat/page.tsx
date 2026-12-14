import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/layout/Legal";

export const metadata: Metadata = { title: "Chính sách bảo mật" };

const MEASURES = [
  "Mật khẩu được băm bằng thuật toán scrypt (N=32768, r=8, p=3) kèm chuỗi muối ngẫu nhiên cho từng tài khoản. Trang không lưu mật khẩu gốc và không có cách nào đọc lại mật khẩu.",
  "Phiên đăng nhập dùng token truy cập ký HS256, sống 15 phút. Token làm mới là chuỗi ngẫu nhiên sống 30 ngày, cơ sở dữ liệu chỉ lưu bản băm SHA-256 của nó.",
  "Mỗi lần làm mới, token cũ bị thu hồi. Nếu một token đã thu hồi bị dùng lại, toàn bộ chuỗi phiên đó bị thu hồi và người dùng phải đăng nhập lại.",
  "Cookie đăng nhập đặt cờ HttpOnly để mã chạy trong trang không đọc được, SameSite=Lax để hạn chế yêu cầu giả mạo từ trang khác, và Secure để chỉ gửi qua HTTPS ở môi trường chính thức.",
  "Dữ liệu lưu trên cơ sở dữ liệu PostgreSQL của Neon, kết nối được mã hóa. Truy vấn đi qua Prisma với tham số hóa, chống SQL injection.",
  "Khu vực quản trị tách riêng khỏi tài khoản người đọc. Phiên quản trị ký HMAC-SHA256, có thời hạn, và chữ ký được so sánh bằng hàm chống tấn công đo thời gian.",
  "Ảnh tải lên chỉ nhận định dạng ảnh, có giới hạn dung lượng, và chỉ được lưu khi do chính Trang tải lên Cloudinary. Trang không nhận đường dẫn ảnh tùy ý từ người dùng.",
  "Bài đăng cộng đồng phải được quản trị duyệt trước khi hiển thị. Nội dung bài và bình luận được lọc từ cấm, và mỗi tài khoản có giới hạn số bài, số bình luận trong một ngày.",
  "Thống kê lượt xem dùng một mã khách ngẫu nhiên trong cookie, không gắn với tài khoản và không ghi địa chỉ IP vào cơ sở dữ liệu.",
];

export default function PrivacyPage() {
  return (
    <LegalPage title="Chính sách bảo mật" updated="13/12/2026">
      <p className="text-sm leading-relaxed text-bone/85">
        Chính sách này nêu dữ liệu Trang lưu giữ và các biện pháp Trang dùng để bảo vệ dữ liệu đó.
      </p>

      <Section title="1. Dữ liệu được lưu">
        <p>
          Khi đăng ký và sử dụng, Trang lưu tên đăng nhập (tài khoản tạo trước đây là email), tên hiển thị, mật khẩu ở dạng đã băm, ảnh đại diện nếu có, tiến độ đọc, đánh giá, bài đăng và bình luận của người dùng. Trang không yêu cầu số điện thoại hay giấy tờ tùy thân. Nếu đăng ký hoặc liên kết bằng Google, Trang lưu mã định danh tài khoản do Google cấp, không lưu email hay mật khẩu Google. Nếu người dùng chưa tự đặt tên hiển thị hoặc ảnh đại diện thì Trang lấy tên và ảnh từ Google để dùng, người dùng đổi hoặc xóa được. Người dùng có tên đăng nhập hủy liên kết được bất cứ lúc nào.
        </p>
      </Section>

      <Section title="2. Biện pháp bảo mật">
        <ul className="list-disc space-y-2 pl-5">
          {MEASURES.map((m) => <li key={m}>{m}</li>)}
        </ul>
      </Section>

      <Section title="3. Chia sẻ dữ liệu">
        <p>
          Trang không bán dữ liệu người dùng và không dùng dữ liệu đó cho quảng cáo. Dữ liệu chỉ nằm trên hai dịch vụ hạ tầng là Neon (cơ sở dữ liệu) và Cloudinary (ảnh), hoặc được cung cấp khi cơ quan nhà nước có thẩm quyền yêu cầu theo quy định pháp luật.
        </p>
      </Section>

      <Section title="4. Quyền của người dùng và giới hạn">
        <p>
          Người dùng có quyền yêu cầu xem, sửa hoặc xóa dữ liệu của mình qua trang <Link href="/lien-he" className="text-wisp hover:underline">Liên hệ</Link>. Không hệ thống nào an toàn tuyệt đối, vì vậy người dùng nên đặt mật khẩu riêng cho Trang và báo ngay khi nghi ngờ tài khoản bị truy cập trái phép.
        </p>
      </Section>
    </LegalPage>
  );
}
