"use client";

import { Button } from "@/components/ui/Button";
import { theme } from "@/theme";
import { clearIntroSeen } from "../intro/introSeen";
import { ROUTES } from "../links";

export function ReplayIntroButton() {
  const onReplay = () => {
    clearIntroSeen();
    // 整頁重新載入:開場元件掛上時才讀紀錄(技術設計「狀態」開場)
    window.location.assign(ROUTES.map);
  };
  return (
    <Button variant="ghost" size="sm" onClick={onReplay}>
      {theme.copy.shell.replayIntro}
    </Button>
  );
}
