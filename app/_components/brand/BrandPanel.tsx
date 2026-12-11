"use client";

import { useState } from "react";
import { BottomSheet, type SheetSnap } from "@/components/ui/BottomSheet";
import { SidePanel } from "@/components/ui/SidePanel";
import type { Brand } from "@/lib/brands/types";
import { theme } from "@/theme";
import { BrandDetail } from "./BrandDetail";
import { useIsMobile } from "./useIsMobile";

/** 品牌詳細面板:768px 以上從右側滑出,以下從底部拉起(開啟時 85% 高) */
export function BrandPanel({ brand, onClose }: { brand: Brand | null; onClose: () => void }) {
  const isMobile = useIsMobile();
  const [snap, setSnap] = useState<SheetSnap>("full");
  // 面板關掉時把高度設回 85%,下次打開又是 85%(React 文件「props 改變時調整 state」)
  const [wasOpen, setWasOpen] = useState(brand !== null);
  if (wasOpen !== (brand !== null)) {
    setWasOpen(brand !== null);
    if (brand === null) setSnap("full");
  }
  const title = brand?.name ?? "";
  const content = brand ? <BrandDetail brand={brand} /> : null;
  if (isMobile) {
    return (
      <BottomSheet open={brand !== null} onClose={onClose} title={title} snap={snap} onSnapChange={setSnap} labels={theme.copy.ui}>
        {content}
      </BottomSheet>
    );
  }
  return (
    <SidePanel open={brand !== null} onClose={onClose} title={title} closeLabel={theme.copy.ui.close}>
      {content}
    </SidePanel>
  );
}
