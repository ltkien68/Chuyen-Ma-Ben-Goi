"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { dummyHash, hashPassword, verifyPassword } from "./password";
import { clearOAuthProof, endUserSession, startUserSession, toSession } from "./session";

export type AuthState = { error?: string; username?: string; name?: string };

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
// Chỉ áp cho đăng ký mới; tên đã tạo theo quy tắc cũ vẫn đăng nhập được.
const USERNAME = /^(?=.*[a-z])(?=.*[0-9])[a-z0-9]{5,30}$/;

export async function register(_: AuthState, fd: FormData): Promise<AuthState> {
  const username = text(fd, "username"); // không tự hạ chữ hoa: gõ hoa thì báo lỗi
  const typedName = text(fd, "name");
  const name = typedName || username; // bỏ trống: tạm dùng tên đăng nhập, liên kết Google sẽ thay bằng tên Google
  const password = String(fd.get("password") ?? "");
  const keep = { username, name: typedName };

  if (!USERNAME.test(username)) return { ...keep, error: "Tên đăng nhập cần 5 đến 30 ký tự, có cả chữ thường và số, không dấu, không cách, không ký tự đặc biệt." };
  if (name.length < 2 || name.length > 40) return { ...keep, error: "Tên hiển thị cần từ 2 đến 40 ký tự." };
  if (password.length < 8 || password.length > 128) return { ...keep, error: "Mật khẩu cần từ 8 đến 128 ký tự." };
  if (password !== String(fd.get("confirm") ?? "")) return { ...keep, error: "Hai lần nhập mật khẩu không khớp." };

  try {
    const user = await prisma.user.create({ data: { username, name, passwordHash: await hashPassword(password) } });
    await clearOAuthProof();
    await startUserSession(toSession(user));
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return { ...keep, error: "Tên đăng nhập này đã có người dùng." };
    throw e;
  }
  redirect("/");
}

export async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const username = text(fd, "username").toLowerCase();
  const password = String(fd.get("password") ?? "");
  // Tài khoản tạo trước đây đăng nhập bằng email.
  const user = await prisma.user.findUnique({ where: username.includes("@") ? { email: username } : { username } });
  // Không có tài khoản vẫn băm một lần, để không đoán được tên nào đã đăng ký qua thời gian trả lời.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !ok) return { username, error: "Tên đăng nhập hoặc mật khẩu không đúng." };

  await clearOAuthProof();
  await startUserSession(toSession(user));
  redirect("/");
}

export async function logout() {
  await endUserSession();
}
