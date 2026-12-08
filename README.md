# Chuyện Ma Bên Gối

Web đọc truyện ma: Next.js 16 (App Router) + PostgreSQL (Prisma 7) + Tailwind 4.

## Chạy lần đầu

```powershell
docker compose up -d          # bật PostgreSQL (hoặc dùng Postgres có sẵn, sửa DATABASE_URL trong .env)
copy .env.example .env
npm install                   # tự chạy prisma generate
npm run db:push               # tạo bảng theo prisma/schema.prisma
npm run db:seed               # nạp 8 truyện mẫu
npm run dev                   # http://localhost:3000
```

Thêm/sửa truyện: `npm run db:studio` (Prisma Studio). Nội dung chương: các đoạn cách nhau bằng một dòng trống.

## Cấu trúc thư mục

```
prisma/
  schema.prisma        Bảng Genre, Story, Chapter
  seed.ts              Dữ liệu mẫu
src/
  app/
    layout.tsx         Font, metadata chung
    globals.css        Bảng màu (đổi màu toàn site ở @theme)
    (site)/            Các trang có header + footer
      layout.tsx
      page.tsx                    Trang chủ: banner, truyện mới, đọc nhiều
      truyen/page.tsx             Danh sách + tìm kiếm (?q=) + sắp xếp (?sap-xep=)
      truyen/[slug]/page.tsx      Chi tiết truyện, danh sách chương
      the-loai/[slug]/page.tsx    Truyện theo thể loại
    (reader)/          Trang đọc, giao diện riêng không header
      truyen/[slug]/[chuong]/page.tsx   /truyen/abc/chuong-1
  components/
    layout/            Header, Footer, Logo, SearchForm
    story/             StoryCard, StoryGrid, StoryCover, HeroSlider, SortTabs, SectionHeading
    reader/            ReaderShell (thanh công cụ, cỡ chữ, nền Đêm/Giấy)
  lib/
    db.ts              Prisma client
    queries.ts         Mọi truy vấn DB nằm ở đây
  generated/prisma/    Code Prisma tự sinh (không sửa, không commit)
```

## Bảng màu

| Tên       | Hex       | Dùng cho              |
|-----------|-----------|-----------------------|
| ink       | `#04070d` | Nền chính             |
| abyss     | `#0a1426` | Header, khối nổi      |
| tide      | `#16294a` | Viền, hover           |
| lantern   | `#2563eb` | Nút chính             |
| wisp      | `#8db3ff` | Chữ nhấn, số xếp hạng |
| bone      | `#dde5f2` | Chữ chính             |
| fog       | `#7d8ba6` | Chữ phụ               |

Font: Grenze Gotisch (tiêu đề), Be Vietnam Pro (giao diện), Literata (nội dung truyện).

## Lưu ý

- `npm run build` cần DB đang chạy (trang chủ được render sẵn lúc build, làm mới mỗi 5 phút).
- Truyện chưa có `coverUrl` sẽ hiện bìa chữ tự sinh.
