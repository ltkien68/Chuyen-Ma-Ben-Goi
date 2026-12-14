import { NextResponse, type NextRequest } from "next/server";

/*
  Trang quản trị ở tên miền riêng (ADMIN_HOST), trang đọc ở SITE_HOST, cùng một bản deploy.
  Chưa đặt đủ hai biến thì không chia gì cả: /quan-tri vẫn vào được trên mọi tên miền.
  Đây chỉ là chia đường; việc kiểm tra đăng nhập quản trị vẫn nằm trong từng trang và server action.
*/
export function proxy(req: NextRequest) {
  const { ADMIN_HOST: admin, SITE_HOST: site } = process.env;
  if (!admin || !site || admin === site) return;

  const { pathname, search } = req.nextUrl;
  const isAdminPath = pathname === "/quan-tri" || pathname.startsWith("/quan-tri/");

  if (req.headers.get("host") !== admin) return isAdminPath ? new NextResponse(null, { status: 404 }) : undefined;
  if (isAdminPath) return;
  // Mở tên miền quản trị là vào thẳng quản trị; các link "Xem trên web" thì đưa về trang đọc.
  return NextResponse.redirect(pathname === "/" ? new URL("/quan-tri", req.url) : `https://${site}${pathname}${search}`);
}

// Bỏ qua file tĩnh (có dấu chấm), _next và các API.
export const config = { matcher: "/((?!_next|api|.*\\..*).*)" };
