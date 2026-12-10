"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { accentStyle } from "./Tag";
import { cx } from "./cx";

export type FilterChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onClick"> & {
  pressed: boolean;
  onPressedChange?: (next: boolean) => void;
  accent?: string;
  edge?: string;
  icon?: ReactNode;
  /** 選取時右上角的小徽章(頁面傳圖,元件不拿主題素材) */
  badge?: ReactNode;
  children: ReactNode;
};

export function FilterChip({ pressed, onPressedChange, accent, edge, icon, badge, children, className, style, ...rest }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onPressedChange?.(!pressed)}
      style={{ ...accentStyle(accent, edge), ...style }}
      className={cx(
        "relative inline-flex min-h-11 items-center gap-2 rounded-pill px-4 type-chip text-primary",
        "transition-[filter] duration-(--duration-fast) ease-(--ease-enter)",
        "enabled:hover:brightness-105 data-[preview=hover]:brightness-105",
        "enabled:active:brightness-95 data-[preview=active]:brightness-95",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:saturate-50",
        pressed
          ? "gloss-accent pop-once"
          : "bg-surface shadow-[inset_0_0_0_2px_var(--accent),0_2px_0_var(--navy-a10)]",
        className,
      )}
      {...rest}
    >
      {icon ? (
        <span aria-hidden className="-ml-2 inline-flex size-7 items-center justify-center overflow-hidden rounded-full bg-surface">
          {icon}
        </span>
      ) : null}
      {children}
      {pressed && badge ? (
        <span aria-hidden className="absolute -top-3 -right-2 size-6">
          {badge}
        </span>
      ) : null}
    </button>
  );
}
