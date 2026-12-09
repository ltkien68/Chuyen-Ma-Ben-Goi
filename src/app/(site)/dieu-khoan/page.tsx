import type { Metadata } from "next";
import Link from "next/link";
import { Clauses, LegalPage, Section } from "@/components/layout/Legal";

export const metadata: Metadata = { title: "Điều khoản dịch vụ" };

export default function TermsPage() {
  return (
    <LegalPage title="Điều khoản dịch vụ" updated="09/12/2026">
      <p className="text-sm leading-relaxed text-bone/85">
        Điều khoản này điều chỉnh việc sử dụng Chuyện Ma Bên Gối (sau đây gọi là &ldquo;Trang&rdquo;) và áp dụng cho mọi người truy cập, kể cả khi chưa đăng ký tài khoản.
      </p>

      <Section title="1. Chấp nhận điều khoản">
        <Clauses n={1} items={[
          "Khi truy cập Trang, đăng ký tài khoản hoặc sử dụng bất kỳ chức năng nào của Trang, người dùng xác nhận đã đọc, hiểu và đồng ý với Điều khoản này.",
          "Người dùng không đồng ý với bất kỳ nội dung nào của Điều khoản phải ngừng sử dụng Trang.",
          "Chủ Trang có quyền sửa đổi Điều khoản vào bất kỳ thời điểm nào. Bản sửa đổi có hiệu lực kể từ khi được đăng tải trên Trang, và việc tiếp tục sử dụng Trang sau thời điểm đó được coi là chấp nhận bản sửa đổi.",
        ]} />
      </Section>

      <Section title="2. Độ tuổi 18+, trách nhiệm và miễn trừ trách nhiệm">
        <Clauses n={2} items={[
          "Trang chỉ dành cho người từ đủ 18 tuổi trở lên. Truyện có yếu tố kinh dị, bạo lực và gây ám ảnh, không phù hợp với người dưới 18 tuổi.",
          "Khi sử dụng Trang, người dùng cam kết mình đã đủ 18 tuổi. Người dưới 18 tuổi không được truy cập Trang hoặc đăng ký tài khoản.",
          "Người dùng tự chịu trách nhiệm về tính trung thực của cam kết trên và về nội dung mình đăng tải, bình luận hoặc gửi đến Trang. Cha mẹ hoặc người giám hộ chịu trách nhiệm quản lý việc sử dụng thiết bị của người dưới 18 tuổi.",
          "Trang không xác minh độ tuổi của người dùng. Chủ Trang không chịu trách nhiệm về hậu quả phát sinh từ việc người dưới 18 tuổi truy cập Trang hoặc từ việc người dùng khai báo không đúng.",
          "Truyện là tác phẩm hư cấu. Nhân vật, sự việc và địa danh trong truyện không nhằm chỉ người hay sự kiện có thật. Chủ Trang không chịu trách nhiệm về phản ứng tâm lý hoặc sức khỏe phát sinh khi người dùng đọc nội dung kinh dị.",
          "Trang được cung cấp theo hiện trạng. Chủ Trang không bảo đảm Trang hoạt động liên tục hoặc không có lỗi, và trong phạm vi pháp luật cho phép, không chịu trách nhiệm về thiệt hại gián tiếp phát sinh từ việc sử dụng Trang.",
        ]} />
      </Section>

      <Section title="3. Bản quyền nội dung">
        <Clauses n={3} items={[
          "Toàn bộ truyện trên Trang, gồm cốt truyện, nhân vật, tình tiết và văn bản, do chủ Trang sáng tác và quyết định hướng phát triển. Quyền tác giả đối với các tác phẩm này thuộc chủ Trang theo pháp luật Việt Nam về sở hữu trí tuệ.",
          "Người dùng được đọc truyện trên Trang cho mục đích cá nhân, phi thương mại.",
          "Khi chưa có chấp thuận bằng văn bản của chủ Trang, người dùng không được sao chép, đăng lại, dịch, chuyển thể, đọc hoặc thu âm thành audio hay video, thu thập dữ liệu tự động, hoặc dùng nội dung truyện vào mục đích thương mại.",
          "Bài đăng, bình luận và đánh giá thuộc về người viết. Khi đăng lên Trang, người dùng cấp cho chủ Trang quyền không độc quyền, miễn phí, để hiển thị và lưu trữ nội dung đó trên Trang, đồng thời bảo đảm nội dung không xâm phạm quyền của người khác.",
          "Chủ Trang có quyền từ chối duyệt, ẩn hoặc xóa nội dung của người dùng mà không cần báo trước.",
          "Người gửi truyện đến email của Trang xác nhận đó là trải nghiệm hoặc sáng tác của chính mình, và đồng ý để chủ Trang biên soạn lại, chỉnh sửa và đăng tải. Chủ Trang không có nghĩa vụ đăng và không trả nhuận bút, trừ khi hai bên có thỏa thuận riêng bằng văn bản. Bản đã biên soạn lại thuộc quyền tác giả của chủ Trang, còn bản gốc vẫn thuộc người gửi.",
        ]} />
      </Section>

      <Section title="4. Liên hệ">
        <p>
          Thắc mắc về Điều khoản hoặc yêu cầu gỡ nội dung xin gửi qua trang <Link href="/lien-he" className="text-wisp hover:underline">Liên hệ</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
