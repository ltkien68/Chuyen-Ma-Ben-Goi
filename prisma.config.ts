import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // CLI (db push, migrate) dùng kết nối trực tiếp của Neon: pooler (PgBouncer) không hợp cho đổi schema.
  // Postgres trên máy không có biến này thì dùng DATABASE_URL. App lúc chạy vẫn dùng DATABASE_URL (pooled) trong src/lib/db.ts.
  datasource: { url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL },
});
