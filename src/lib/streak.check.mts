// Tự kiểm tra streak. Chạy: npx tsx src/lib/streak.check.mts
import assert from "node:assert/strict";
import { currentStreak, longestStreak, vnDay } from "./streak";

const days = new Set(["2026-12-05", "2026-12-07", "2026-12-08", "2026-12-09"]);
assert.equal(currentStreak(days, "2026-12-09"), 3, "đọc hôm nay: tính cả hôm nay");
assert.equal(currentStreak(days, "2026-12-10"), 3, "hôm nay chưa đọc: chuỗi tới hôm qua vẫn còn");
assert.equal(currentStreak(days, "2026-12-11"), 0, "bỏ một ngày thì mất chuỗi");
assert.equal(currentStreak(new Set(["2026-12-31", "2027-01-01"]), "2027-01-01"), 2, "qua năm mới");
assert.equal(longestStreak(days), 3);
assert.equal(longestStreak([]), 0);
assert.equal(vnDay(new Date("2026-12-09T17:30:00Z")), "2026-12-10", "0h30 sáng giờ VN đã là ngày mới");
console.log("streak.check: OK");
