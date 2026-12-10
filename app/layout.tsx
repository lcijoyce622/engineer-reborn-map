import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "軟體工程師失業轉生地圖",
  description: "被 AI 取代的工程師,在地圖上找加盟轉生的路",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body className="bg-page font-sans text-primary">{children}</body>
    </html>
  );
}
