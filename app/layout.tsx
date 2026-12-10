import type { Metadata } from "next";
import type { ReactNode } from "react";
import { formatDate } from "@/lib/brands/format";
import { loadBrands } from "@/lib/data/loadBrands";
import { BottomTabs } from "./_components/shell/BottomTabs";
import { SiteFooter } from "./_components/shell/SiteFooter";
import { SiteHeader } from "./_components/shell/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "軟體工程師失業轉生地圖",
  description: "被 AI 取代的工程師,在地圖上找加盟轉生的路",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // 打包時讀一次:資料更新日期 = 品牌資料檔的產生時間
  const dataDate = formatDate(loadBrands().generatedAt);
  return (
    <html lang="zh-Hant">
      {/* 手機的底部分頁是固定在畫面底部的,pb-16 讓頁尾不被它擋住 */}
      <body className="flex min-h-dvh flex-col bg-page pb-16 font-sans text-primary md:pb-0">
        <SiteHeader dataDate={dataDate} />
        <div className="flex-1">{children}</div>
        <SiteFooter dataDate={dataDate} />
        <BottomTabs />
      </body>
    </html>
  );
}
