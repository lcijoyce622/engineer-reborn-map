"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/cx";
import { Section } from "./Section";
import { CONTRAST_PAIRS } from "./tokens";

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(rgb: string): number | null {
  const parts = rgb.match(/[\d.]+/g);
  if (!parts || parts.length < 3) return null;
  const [r, g, b] = parts.slice(0, 3).map(Number);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 對比值;算不出來回 null */
export function contrastOf(color: string, background: string): number | null {
  const a = luminance(color);
  const b = luminance(background);
  if (a === null || b === null) return null;
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function ContrastSection() {
  const rowsRef = useRef<HTMLDivElement>(null);
  const [ratios, setRatios] = useState<(number | null)[]>([]);

  useEffect(() => {
    const rows = rowsRef.current?.querySelectorAll<HTMLElement>("[data-contrast-row]") ?? [];
    const next = Array.from(rows, (row) => {
      const style = getComputedStyle(row);
      return contrastOf(style.color, style.backgroundColor);
    });
    // 對比要等樣式套上才算得出來,只算一次
    setRatios(next);
  }, []);

  return (
    <Section id="contrast" title="對比檢查">
      <p className="type-body-sm text-secondary">一般文字至少 4.5:1;大字和圖形(焦點框)至少 3:1。</p>
      <div ref={rowsRef} className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
        {CONTRAST_PAIRS.map((pair, index) => {
          const ratio = ratios[index];
          const pass = ratio !== null && ratio !== undefined && ratio >= (pair.large ? 3 : 4.5);
          return (
            <div
              key={pair.label}
              data-contrast-row
              data-large={pair.large}
              className={cx("flex items-center justify-between gap-3 rounded-control px-4 py-3 type-body-sm", pair.textClass, pair.bgClass)}
            >
              <span>{pair.label}</span>
              <span className="type-caption tabular-nums" data-contrast-ratio>
                {ratio ? `${ratio.toFixed(2)} ${pass ? "通過" : "不足"}` : "…"}
              </span>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
