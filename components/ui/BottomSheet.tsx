"use client";

import { useId, type ReactNode } from "react";
import { Button } from "./Button";
import { CloseIcon } from "./CloseIcon";
import { PanelBackdrop } from "./PanelBackdrop";
import { cx } from "./cx";
import { useDialogFocus } from "./useDialogFocus";
import { usePresence } from "./usePresence";

export type SheetSnap = "peek" | "full";

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** peek:只拉起一點;full:幾乎整頁 */
  snap: SheetSnap;
  onSnapChange: (next: SheetSnap) => void;
  /** 按鈕的無障礙名稱(文案由頁面從主題拿) */
  labels: { close: string; expand: string; collapse: string };
  /** 面板底邊離畫面底部多高(CSS 長度,例如 4rem);不給就貼齊底部 */
  bottomInset?: string;
  /** 面板外蓋半透明遮罩,點遮罩關閉(遮罩底邊跟面板一樣停在 bottomInset);有遮罩時 Tab 只在面板裡轉 */
  backdrop?: boolean;
  children: ReactNode;
};

/** 手機從下方拉起的面板;把手按鈕切換高度,鍵盤可操作。關閉時往下整個滑出,動畫跑完才拿掉。 */
export function BottomSheet({ open, onClose, title, snap, onSnapChange, labels, bottomInset, backdrop = false, children }: BottomSheetProps) {
  const titleId = useId();
  const ref = useDialogFocus<HTMLElement>({
    open,
    onClose,
    getInitialFocus: (container) => container.querySelector<HTMLElement>("[data-dialog-title]"),
    trap: backdrop,
  });
  const { rendered, closing, onExited } = usePresence(open);
  if (!rendered) return null;
  const isFull = snap === "full";
  const insetStyle = bottomInset ? { bottom: bottomInset } : undefined;
  return (
    <>
      {backdrop ? <PanelBackdrop onClose={onClose} closing={closing} style={insetStyle} /> : null}
      <section
        ref={ref}
        role="dialog"
        aria-modal={backdrop}
        aria-labelledby={titleId}
        data-snap={snap}
        data-closing={closing || undefined}
        style={insetStyle}
        onAnimationEnd={(event) => {
          if (closing && event.target === event.currentTarget) onExited();
        }}
        className={cx(
          "fixed inset-x-0 bottom-0 z-40 flex flex-col rounded-t-panel bg-surface text-primary shadow-overlay",
          closing ? "pointer-events-none exit-down" : "enter-rise",
          "transition-[height] duration-(--duration-base) ease-(--ease-enter)",
          isFull ? "h-[85vh]" : "h-[40vh]",
        )}
      >
        <button
          type="button"
          aria-label={isFull ? labels.collapse : labels.expand}
          aria-expanded={isFull}
          onClick={() => onSnapChange(isFull ? "peek" : "full")}
          className="mx-auto flex min-h-11 w-24 items-center justify-center"
        >
          <span aria-hidden className="block h-1 w-12 rounded-pill bg-surface-sunken" />
        </button>
        <div className="flex items-start gap-3 px-4">
          <h2 id={titleId} data-dialog-title tabIndex={-1} className="flex-1 type-title">
            {title}
          </h2>
          <Button variant="ghost" size="sm" aria-label={labels.close} onClick={onClose}>
            <CloseIcon />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-6">{children}</div>
      </section>
    </>
  );
}
