"use client";

import { useCallback, useEffect, useState } from "react";

/** 動畫沒跑完(例如分頁在背景、動畫被停掉)時,最晚這麼久後還是拿掉 */
const EXIT_FALLBACK_MS = 1000;

/**
 * 彈出層的出現狀態:`open` 變 false 後先進入 closing(留在畫面上跑退場動畫),
 * 動畫結束呼叫 `onExited` 才真的拿掉(動畫沒跑完時最晚 1 秒)。狀態:closed → open → closing → closed。
 */
export function usePresence(open: boolean) {
  const [rendered, setRendered] = useState(open);
  // 打開時立刻掛上(React 文件「props 改變時調整 state」)
  if (open && !rendered) setRendered(true);
  const closing = rendered && !open;
  const onExited = useCallback(() => setRendered(false), []);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(onExited, EXIT_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [closing, onExited]);

  return { rendered, closing, onExited };
}
