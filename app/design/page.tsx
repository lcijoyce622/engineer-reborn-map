import type { Metadata } from "next";
import { Icon } from "@/components/ui/Icon";
import { theme } from "@/theme";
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
    <>
      <header className="flex items-center gap-3 bg-linear-to-r from-[var(--gradient-topbar-from)] to-[var(--gradient-topbar-to)] px-6 py-4">
        <Icon src={theme.assets.logo} alt="" width={36} fallbackText="" />
        <h1 className="type-heading text-inverted [text-shadow:0_2px_0_var(--sky-600)]">設計規範</h1>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6">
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
    </>
  );
}
