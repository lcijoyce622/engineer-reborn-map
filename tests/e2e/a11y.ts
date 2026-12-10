/** e2e 共用的無障礙門檻和對比計算(WCAG 2.1 AA) */

export const MOBILE = { width: 375, height: 812 };
/** 手機上可以按的東西最小高度 */
export const MIN_TOUCH_PX = 44;
export const MIN_FOCUS_OUTLINE_PX = 2;
/** 一般文字對比 */
export const AA_NORMAL = 4.5;
/** 大字、圖形(焦點框)對比 */
export const AA_LARGE = 3;

const channel = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** 計算後樣式的顏色字串(rgb/rgba)→ 相對亮度 */
const luminanceOf = (rgb: string) => {
  const [r, g, b] = (rgb.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

/** 兩個顏色字串的對比值 */
export function contrastRatio(foreground: string, background: string): number {
  const a = luminanceOf(foreground);
  const b = luminanceOf(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
