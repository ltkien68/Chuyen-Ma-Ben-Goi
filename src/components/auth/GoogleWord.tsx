// Màu từng chữ theo logo Google: xanh dương, đỏ, vàng, xanh dương, xanh lá, đỏ.
const LETTERS = [
  ["G", "#4285F4"],
  ["o", "#EA4335"],
  ["o", "#FBBC05"],
  ["g", "#4285F4"],
  ["l", "#34A853"],
  ["e", "#EA4335"],
];

export default function GoogleWord() {
  return (
    <span>
      {/* Trình đọc màn hình đọc nguyên từ, không đánh vần từng chữ */}
      <span className="sr-only">Google</span>
      <span aria-hidden>
        {LETTERS.map(([letter, color], i) => (
          <span key={i} style={{ color }}>{letter}</span>
        ))}
      </span>
    </span>
  );
}
