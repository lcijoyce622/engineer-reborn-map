/** 把 0 到 1 的亂數換成第幾句;length 是 0 回 0 */
export function pickIndex(random: number, length: number): number {
  if (length <= 0) return 0;
  return Math.min(length - 1, Math.floor(random * length));
}
