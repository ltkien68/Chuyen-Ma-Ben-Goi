"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { dummyHash, hashPassword, verifyPassword } from "./password";
import { endUserSession, startUserSession, toSession } from "./session";

export type AuthState = { error?: string; email?: string; name?: string };

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = text(fd, "email").toLowerCase();
  const name = text(fd, "name");
  const password = String(fd.get("password") ?? "");
  const keep = { email, name };

  if (!EMAIL.test(email) || email.length > 254) return { ...keep, error: "Email không hợp lệ." };
  if (name.length < 2 || name.length > 40) return { ...keep, error: "Tên hiển thị cần từ 2 đến 40 ký tự." };
  if (password.length < 8 || password.length > 128) return { ...keep, error: "Mật khẩu cần từ 8 đến 128 ký tự." };
  if (password !== String(fd.get("confirm") ?? "")) return { ...keep, error: "Hai lần nhập mật khẩu không khớp." };

  try {
    const user = await prisma.user.create({ data: { email, name, passwordHash: await hashPassword(password) } });
    await startUserSession(toSession(user));
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return { ...keep, error: "Email này đã có tài khoản. Hãy đăng nhập." };
    throw e;
  }
  redirect("/");
}

export async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = text(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const user = await prisma.user.findUnique({ where: { email } });
  // Không có tài khoản vẫn băm một lần, để không đoán được email nào đã đăng ký qua thời gian trả lời.
  // Tài khoản Google / Facebook không có hash scrypt: cũng băm giả để thời gian trả lời như nhau.
  const stored = user?.passwordHash.startsWith("scrypt$") ? user.passwordHash : await dummyHash();
  const ok = await verifyPassword(password, stored);
  // Phải xét cả loại tài khoản: hash giả cũng khớp nếu ai gõ đúng chuỗi dùng để tạo nó.
  if (!user || !user.passwordHash.startsWith("scrypt$") || !ok) return { email, error: "Email hoặc mật khẩu không đúng." };

  await startUserSession(toSession(user));
  redirect("/");
}

export async function logout() {
  await endUserSession();
}
