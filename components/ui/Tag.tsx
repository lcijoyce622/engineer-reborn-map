import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";

export type TagProps = {
  /** solid:實心亮面;soft:白底加彩色外框 */
  variant?: "solid" | "soft";
  /** 實心底色(CSS 顏色值,例如 var(--color-job-drink)) */
  accent?: string;
  /** 下緣厚邊的顏色 */
  edge?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function accentStyle(accent?: string, edge?: string): CSSProperties {
  // CSS 自訂屬性(--accent、--edge)不在 CSSProperties 型別裡,只能轉型
  return { "--accent": accent ?? "var(--gold-400)", "--edge": edge ?? "var(--gold-700)" } as CSSProperties;
}

export function Tag({ variant = "solid", accent, edge, icon, children, className }: TagProps) {
  return (
    <span
      style={accentStyle(accent, edge)}
      className={cx(
        "inline-flex min-h-7 items-center gap-2 rounded-pill px-3 py-1 type-caption text-primary",
        variant === "solid" ? "gloss-accent" : "bg-surface shadow-[inset_0_0_0_2px_var(--accent)]",
        className,
      )}
    >
      {icon ? (
        <span aria-hidden className="-ml-2 inline-flex size-6 items-center justify-center overflow-hidden rounded-full bg-surface">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}
