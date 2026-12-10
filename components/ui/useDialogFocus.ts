"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

type Options = {
  open: boolean;
  onClose: () => void;
  /** 打開時要聚焦的元素;不給就聚焦容器裡第一個可操作的元素 */
  getInitialFocus?: (container: HTMLElement) => HTMLElement | null;
  /** Tab 要不要困在容器裡(會擋住後面畫面的彈窗才要) */
  trap?: boolean;
};

/**
 * 彈出層共用的鍵盤行為:打開時把焦點移進去、Esc 關閉、關閉後焦點回到打開前的地方。
 */
export function useDialogFocus<T extends HTMLElement>({ open, onClose, getInitialFocus, trap = false }: Options) {
  const containerRef = useRef<T>(null);
  const onCloseRef = useRef(onClose);
  const getInitialFocusRef = useRef(getInitialFocus);

  useEffect(() => {
    onCloseRef.current = onClose;
    getInitialFocusRef.current = getInitialFocus;
  });

  useEffect(() => {
    if (!open) return;
    const container = containerRef.current;
    if (!container) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusables = () => Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE));
    const initial = getInitialFocusRef.current?.(container) ?? focusables()[0] ?? container;
    initial.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (!trap || event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !container.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !container.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [open, trap]);

  return containerRef;
}
