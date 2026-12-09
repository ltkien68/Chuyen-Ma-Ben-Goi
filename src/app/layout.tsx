import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Grenze_Gotisch, Literata } from "next/font/google";
import Track from "@/components/Track";
import "./globals.css";

const grenze = Grenze_Gotisch({ subsets: ["vietnamese"], weight: ["500", "700"], variable: "--font-grenze" });
const beVietnam = Be_Vietnam_Pro({ subsets: ["vietnamese"], weight: ["400", "500", "600"], variable: "--font-be-vietnam" });
const literata = Literata({ subsets: ["vietnamese"], variable: "--font-literata" });

export const metadata: Metadata = {
  title: { default: "Chuyện Ma Bên Gối | Truyện ma mới mỗi đêm", template: "%s | Chuyện Ma Bên Gối" },
  description: "Truyện ma, chuyện tâm linh, kinh dị dân gian Việt Nam. Đọc miễn phí, cập nhật mỗi tuần.",
};

export const viewport: Viewport = { themeColor: "#04070d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${grenze.variable} ${beVietnam.variable} ${literata.variable}`}>
      <body className="antialiased">
        {children}
        <Track />
      </body>
    </html>
  );
}
