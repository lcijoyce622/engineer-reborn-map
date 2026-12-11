"use client";

import type { CSSProperties } from "react";
import { cx } from "./cx";

/** 面板後面的半透明遮罩;點了關閉面板,關閉時淡出(淡出中不擋點擊)。給鍵盤用的關閉方式是面板的 Esc 和關閉按鈕,所以遮罩本身不進 Tab 順序。 */
export function PanelBackdrop({ onClose, closing, style }: { onClose: () => void; closing: boolean; style?: CSSProperties }) {
  return (
    <div
      aria-hidden
      data-panel-backdrop
      data-closing={closing || undefined}
      onClick={closing ? undefined : onClose}
      style={style}
      className={cx("fixed inset-0 z-30 bg-overlay", closing ? "pointer-events-none exit-fade" : "enter-fade")}
    />
  );
}
