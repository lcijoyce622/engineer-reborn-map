"use client";

import { useState } from "react";
import { BottomSheet, type SheetSnap } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { SidePanel } from "@/components/ui/SidePanel";
import { INDUSTRY_IDS, theme } from "@/theme";
import { IntroDialog } from "../../_components/intro/IntroDialog";
import { Section } from "./Section";

type Open = "none" | "panel" | "sheet" | "dialog";

export function OverlaySection() {
  const [open, setOpen] = useState<Open>("none");
  const [snap, setSnap] = useState<SheetSnap>("peek");
  const close = () => setOpen("none");

  return (
    <Section id="overlays" title="面板與提示框">
      <p className="type-body-sm text-secondary">打開後焦點會移進去,Esc 關閉,關閉後焦點回到原本的按鈕。</p>
      <div className="flex flex-wrap gap-4">
        <Button variant="secondary" onClick={() => setOpen("panel")}>
          打開側邊面板
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setSnap("peek");
            setOpen("sheet");
          }}
        >
          打開底部面板
        </Button>
        <Button variant="secondary" onClick={() => setOpen("dialog")}>
          打開系統提示
        </Button>
      </div>

      <SidePanel open={open === "panel"} onClose={close} title="側邊面板範例" closeLabel={theme.copy.ui.close}>
        <p className="type-body">品牌詳細面板會用這個外框,從右側滑出。</p>
        <Button>前往官網加盟專區</Button>
      </SidePanel>

      <BottomSheet open={open === "sheet"} onClose={close} title="底部面板範例" snap={snap} onSnapChange={setSnap} labels={theme.copy.ui}>
        <p className="type-body">手機上點地圖的點,從下方拉起這個面板;按上面的把手展開或收起。</p>
      </BottomSheet>

      {/* 直接用正式的開場提示框,範例和地圖頁長得一樣 */}
      <IntroDialog open={open === "dialog"} jobCount={INDUSTRY_IDS.length} onDismiss={close} />
    </Section>
  );
}
