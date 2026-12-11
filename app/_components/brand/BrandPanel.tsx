"use client";

import { useState } from "react";
import { BottomSheet, type SheetSnap } from "@/components/ui/BottomSheet";
import { SidePanel } from "@/components/ui/SidePanel";
import type { Brand } from "@/lib/brands/types";
import { theme } from "@/theme";
import { BrandDetail } from "./BrandDetail";
import { useIsMobile } from "../useIsMobile";

/** 品牌詳細面板:768px 以上從右側滑出,以下從底部拉起(開啟時 85% 高);面板外有遮罩,點遮罩關閉 */
export function BrandPanel({
  brand,
  onClose,
  sheetBottomInset,
}: {
  brand: Brand | null;
  onClose: () => void;
  /** 手機底部面板和遮罩的底邊離畫面底部多高(清單頁、地圖頁都傳底部分頁高度);電腦版不用 */
  sheetBottomInset?: string;
}) {
  const isMobile = useIsMobile();
  const [snap, setSnap] = useState<SheetSnap>("full");
  // 面板關掉時把高度設回 85%,下次打開又是 85%(React 文件「props 改變時調整 state」)
  const [wasOpen, setWasOpen] = useState(brand !== null);
  if (wasOpen !== (brand !== null)) {
    setWasOpen(brand !== null);
    if (brand === null) setSnap("full");
  }
  // 關閉時面板還在跑退場動畫:記住最後打開的品牌,滑出時照樣顯示原本的標題和內容,不會先變空白
  const [shown, setShown] = useState(brand);
  if (brand !== null && brand !== shown) setShown(brand);
  const title = shown?.name ?? "";
  const content = shown ? <BrandDetail brand={shown} /> : null;
  if (isMobile) {
    return (
      <BottomSheet open={brand !== null} onClose={onClose} title={title} snap={snap} onSnapChange={setSnap} labels={theme.copy.ui} bottomInset={sheetBottomInset} backdrop>
        {content}
      </BottomSheet>
    );
  }
  return (
    <SidePanel open={brand !== null} onClose={onClose} title={title} closeLabel={theme.copy.ui.close} backdrop>
      {content}
    </SidePanel>
  );
}
