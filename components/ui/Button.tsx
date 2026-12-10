import type { ButtonHTMLAttributes } from "react";
import { cx } from "./cx";

export type ButtonVariant = "primary" | "gold" | "secondary" | "ghost" | "ghostOnDark";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "relative inline-flex items-center justify-center gap-2 rounded-control select-none whitespace-nowrap " +
  "transition-[filter,box-shadow,background-color] duration-(--duration-fast) ease-(--ease-enter) " +
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:saturate-50";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "gloss-primary gloss-spark text-inverted enabled:hover:brightness-105 data-[preview=hover]:brightness-105",
  gold: "gloss-gold gloss-spark text-on-gold enabled:hover:brightness-105 data-[preview=hover]:brightness-105",
  secondary:
    "border-2 border-strong bg-surface text-primary shadow-[0_3px_0_var(--navy-900)] " +
    "enabled:hover:bg-tab data-[preview=hover]:bg-tab " +
    "enabled:active:shadow-[0_1px_0_var(--navy-900)] data-[preview=active]:shadow-[0_1px_0_var(--navy-900)] " +
    "aria-pressed:shadow-[0_3px_0_var(--navy-900),0_0_0_4px_var(--gold-300)]",
  ghost:
    "text-link enabled:hover:bg-tab data-[preview=hover]:bg-tab " +
    "enabled:active:brightness-95 data-[preview=active]:brightness-95 " +
    "aria-pressed:bg-tab aria-pressed:shadow-[0_0_0_4px_var(--gold-300)]",
  // 深色底(系統提示框)上的文字按鈕
  ghostOnDark:
    "text-inverted underline underline-offset-4 enabled:hover:bg-[var(--white-a12)] data-[preview=hover]:bg-[var(--white-a12)] " +
    "enabled:active:bg-[var(--white-a20)] data-[preview=active]:bg-[var(--white-a20)]",
};

// 手機(640px 以下)所有按鈕至少 44px 高
const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-11 px-3 type-button-sm sm:min-h-8",
  md: "min-h-11 px-6 type-button",
  lg: "min-h-14 px-8 type-button-lg",
};

/** 給 <a> 這類不是 button 的元素套按鈕外觀 */
export function buttonClass({ variant = "primary", size = "md" }: { variant?: ButtonVariant; size?: ButtonSize } = {}): string {
  return cx(BASE, VARIANTS[variant], SIZES[size]);
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={cx(buttonClass({ variant, size }), className)} {...rest} />;
}
