/** Các số trang cần hiện: đầu, cuối, trang đang xem và hai trang kề; null là dấu "…". */
export function pageList(page: number, pages: number) {
  const list: (number | null)[] = [];
  let last = 0;
  for (let n = 1; n <= pages; n++) {
    if (n !== 1 && n !== pages && Math.abs(n - page) > 1) continue;
    // Chỉ hở đúng một số thì hiện luôn số đó thay cho "…".
    if (n - last === 2) list.push(n - 1);
    else if (n - last > 2) list.push(null);
    list.push(n);
    last = n;
  }
  return list;
}
