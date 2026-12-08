import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

// Mức OWASP cho scrypt: N=2^15, r=8, p=3 (~32 MB RAM mỗi lần băm).
const N = 2 ** 15, R = 8, P = 3, KEYLEN = 32;

const derive = (password: string, salt: Buffer, n: number, r: number, p: number) =>
  new Promise<Buffer>((ok, fail) =>
    scrypt(password.normalize("NFKC"), salt, KEYLEN, { N: n, r, p, maxmem: 128 * n * r * 2 } as ScryptOptions, (e, key) =>
      e ? fail(e) : ok(key),
    ),
  );

/** Trả về chuỗi dạng scrypt$N$r$p$salt$hash để sau này đổi tham số vẫn kiểm tra được hash cũ. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, N, R, P);
  return ["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string) {
  const [algo, n, r, p, salt, hash] = stored.split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const key = await derive(password, Buffer.from(salt, "base64url"), Number(n), Number(r), Number(p));
  const expected = Buffer.from(hash, "base64url");
  return key.length === expected.length && timingSafeEqual(key, expected);
}

// Dùng khi email không tồn tại, để thời gian trả lời giống như sai mật khẩu.
let dummy: Promise<string> | undefined;
export const dummyHash = () => (dummy ??= hashPassword("khong-ai-co-mat-khau-nay"));
