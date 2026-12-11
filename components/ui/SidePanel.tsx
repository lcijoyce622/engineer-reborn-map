"use client";

import { useId, type ReactNode } from "react";
import { Button } from "./Button";
import { CloseIcon } from "./CloseIcon";
import { cx } from "./cx";
import { PanelBackdrop } from "./PanelBackdrop";
import { useDialogFocus } from "./useDialogFocus";
import { usePresence } from "./usePresence";

export type SidePanelProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** 關閉按鈕的無障礙名稱(文案由頁面從主題拿) */
  closeLabel: string;
  /** 面板外蓋半透明遮罩,點遮罩關閉;有遮罩時 Tab 只在面板裡轉 */
  backdrop?: boolean;
  children: ReactNode;
};

/** 從右側滑出的面板;打開時焦點在標題、Esc 關閉、關閉後焦點回到打開它的按鈕。關閉時往右整個滑出,動畫跑完才拿掉。 */
export function SidePanel({ open, onClose, title, closeLabel, backdrop = false, children }: SidePanelProps) {
  const titleId = useId();
  const ref = useDialogFocus<HTMLElement>({
    open,
    onClose,
    getInitialFocus: (container) => container.querySelector<HTMLElement>("[data-dialog-title]"),
    trap: backdrop,
  });
  const { rendered, closing, onExited } = usePresence(open);
  if (!rendered) return null;
  return (
    <>
      {backdrop ? <PanelBackdrop onClose={onClose} closing={closing} /> : null}
      <aside
        ref={ref}
        role="dialog"
        aria-modal={backdrop}
        aria-labelledby={titleId}
        data-closing={closing || undefined}
        onAnimationEnd={(event) => {
          if (closing && event.target === event.currentTarget) onExited();
        }}
        className={cx(
          "fixed inset-y-0 right-0 z-40 flex w-[400px] max-w-full flex-col gap-4 overflow-y-auto rounded-l-panel bg-surface p-6 text-primary shadow-overlay",
          closing ? "pointer-events-none exit-right" : "enter-right",
        )}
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
    </>
  );
}
