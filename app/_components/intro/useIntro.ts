"use client";

import { useCallback, useEffect, useReducer } from "react";
import { markIntroSeen, readIntroSeen } from "./introSeen";
import { nextIntroStatus, type IntroStatus } from "./introStatus";

/**
 * 開場走到哪一步(docs/tech-v1.md「狀態」開場)。
 * 打包時是 checking(頁面不含開場);進到瀏覽器後讀紀錄,沒看過就等地圖畫完下一格再顯示。
 */
export function useIntro(): { status: IntroStatus; dismiss: () => void } {
  const [status, send] = useReducer(nextIntroStatus, "checking");

  useEffect(() => {
    if (status !== "checking" && status !== "unseen") return;
    // 等這一格畫完再往下走:回訪者不會閃一下,第一次來的人先看到地圖
    const id = requestAnimationFrame(() => {
      if (status === "checking") send(readIntroSeen() ? "seen" : "unseen");
      else send("reveal");
    });
    return () => cancelAnimationFrame(id);
  }, [status]);

  const dismiss = useCallback(() => {
    markIntroSeen();
    send("dismiss");
  }, []);

  return { status, dismiss };
}
