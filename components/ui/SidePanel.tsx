"use client";

import { useId, type ReactNode } from "react";
import { Button } from "./Button";
import { CloseIcon } from "./CloseIcon";
import { useDialogFocus } from "./useDialogFocus";

export type SidePanelProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** 關閉按鈕的無障礙名稱(文案由頁面從主題拿) */
  closeLabel: string;
  children: ReactNode;
};

/** 從右側滑出的面板;打開時焦點在標題、Esc 關閉、關閉後焦點回到打開它的按鈕。關閉不做動畫。 */
export function SidePanel({ open, onClose, title, closeLabel, children }: SidePanelProps) {
  const titleId = useId();
  const ref = useDialogFocus<HTMLElement>({
    open,
    onClose,
    getInitialFocus: (container) => container.querySelector<HTMLElement>("[data-dialog-title]"),
  });
  if (!open) return null;
  return (
    <aside
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className="fixed inset-y-0 right-0 z-40 flex w-[400px] max-w-full flex-col gap-4 overflow-y-auto rounded-l-panel bg-surface p-6 text-primary shadow-overlay enter-right"
    >
      <div className="flex items-start gap-3">
        <h2 id={titleId} data-dialog-title tabIndex={-1} className="flex-1 type-heading">
          {title}
        </h2>
        <Button variant="ghost" size="sm" aria-label={closeLabel} onClick={onClose}>
          <CloseIcon />
        </Button>
      </div>
      {children}
    </aside>
  );
}
