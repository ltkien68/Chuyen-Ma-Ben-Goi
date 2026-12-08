import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ảnh bìa có thể là URL ngoài; thêm domain vào đây khi dùng <Image>.
  images: { remotePatterns: [] },
};

export default nextConfig;
