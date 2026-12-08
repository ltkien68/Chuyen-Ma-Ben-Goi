// Tự kiểm tra hash mật khẩu. Chạy: npx tsx src/lib/auth/password.check.mts
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "./password";

const h = await hashPassword("mat-khau-dung");
assert.match(h, /^scrypt\$32768\$8\$3\$/);
assert.notEqual(h, await hashPassword("mat-khau-dung"), "mỗi lần băm phải có salt khác");
assert.equal(await verifyPassword("mat-khau-dung", h), true);
assert.equal(await verifyPassword("mat-khau-sai", h), false);
assert.equal(await verifyPassword("mat-khau-dung", "md5$abc"), false, "định dạng lạ thì từ chối");
console.log("password.check: OK");
