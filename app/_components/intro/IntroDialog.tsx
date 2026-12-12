"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SystemDialog } from "@/components/ui/SystemDialog";
import { theme } from "@/theme";
import { fillCopy } from "../fillCopy";

const { intro } = theme.copy;

export type IntroDialogProps = {
  open: boolean;
  /** 資料裡有品牌的職業數(「偵測到可轉生的職業 N 種」) */
  jobCount: number;
  /** 兩顆「是」、「略過」、Esc 都走這裡 */
  onDismiss: () => void;
};

/** 第一次進站的系統提示;什麼時候打開由 useIntro 決定 */
export function IntroDialog({ open, jobCount, onDismiss }: IntroDialogProps) {
  return (
    <SystemDialog
      open={open}
      onClose={onDismiss}
      label={intro.label}
      title={intro.title}
      hero={<Icon src={theme.assets.hero} alt="" width={160} height={240} className="h-auto w-full" fallbackText="" />}
      ornament={<Icon src={theme.assets.ui.medallion} alt="" width={28} fallbackText="" />}
      actions={
        <>
          <div className="flex gap-3">
            <Button variant="gold" className="flex-1" onClick={onDismiss}>
              {intro.accept}
            </Button>
            <Button variant="gold" className="flex-1" onClick={onDismiss}>
              {intro.accept}
            </Button>
          </div>
          <Button variant="ghostOnDark" size="sm" className="self-center" onClick={onDismiss}>
            {intro.skip}
          </Button>
        </>
      }
    >
      {fillCopy(intro.body, { count: jobCount })}
    </SystemDialog>
  );
}
