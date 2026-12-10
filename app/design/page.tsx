import type { Metadata } from "next";
import { ComponentSection } from "./_components/ComponentSection";
import { ContrastSection } from "./_components/ContrastSection";
import { IconSection } from "./_components/IconSection";
import { MotionSection } from "./_components/MotionSection";
import { OverlaySection } from "./_components/OverlaySection";
import { ColorSection, RadiusSection, ShadowSection, SpacingSection, TypeSection } from "./_components/TokenSections";

export const metadata: Metadata = {
  title: "設計規範|軟體工程師失業轉生地圖",
};

export default function DesignPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6">
      <h1 className="type-heading">設計規範</h1>
      <p className="type-body text-secondary">所有 token 和共用元件。數值以 app/globals.css 為準,用法見 docs/design.md。</p>
      <ColorSection />
      <TypeSection />
      <SpacingSection />
      <RadiusSection />
      <ShadowSection />
      <MotionSection />
      <ContrastSection />
      <IconSection />
      <ComponentSection />
      <OverlaySection />
    </main>
  );
}
