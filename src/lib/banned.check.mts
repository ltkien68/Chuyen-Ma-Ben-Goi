// Tự kiểm tra lọc từ cấm. Chạy: npx tsx src/lib/banned.check.mts
import assert from "node:assert/strict";
import { findBanned, normalizeWord } from "./banned";

const words = ["đồ ngu", "ma"].map(normalizeWord);
assert.equal(findBanned("Truyện hay, ĐỒ NGU mới chê", words), "đồ ngu", "không phân biệt hoa thường");
assert.equal(findBanned("Đồ  ngu", words), "đồ ngu", "gộp khoảng trắng");
assert.equal(findBanned("Sáng mai đọc tiếp", words), null, "không khớp một phần của từ khác");
assert.equal(findBanned("con ma!", words), "ma", "dấu câu là ranh giới");
assert.equal(findBanned("đồ ngu".normalize("NFD"), words), "đồ ngu", "chuỗi NFD vẫn khớp");
assert.equal(findBanned("a+b (c)", ["(c)"]), "(c)", "ký tự đặc biệt của regex được thoát");
assert.equal(findBanned("", words), null);
console.log("banned.check: OK");
