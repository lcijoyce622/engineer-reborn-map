import { cx } from "@/components/ui/cx";
import { Section, TokenSample } from "./Section";
import {
  JOB_COLORS,
  PRIMITIVE_COLORS,
  RADIUS_TOKENS,
  SEMANTIC_COLORS,
  SHADOW_TOKENS,
  SPACING_TOKENS,
  TIER_COLORS,
  TYPE_TOKENS,
  type ColorToken,
} from "./tokens";

const SWATCH = "h-14 w-full rounded-control shadow-[inset_0_0_0_1px_var(--navy-a15)]";

function ColorGrid({ title, tokens }: { title: string; tokens: readonly ColorToken[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="type-title">{title}</h3>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-4">
        {tokens.map((token) => (
          <TokenSample key={token.name} name={token.name}>
            {token.swatchClass ? (
              <div className={cx(SWATCH, token.swatchClass)} />
            ) : (
              <div className={SWATCH} style={{ background: `var(${token.name})` }} />
            )}
          </TokenSample>
        ))}
      </div>
    </div>
  );
}

export function ColorSection() {
  return (
    <Section id="colors" title="顏色">
      <p className="type-body-sm text-secondary">元件只用用途色;原始色只在 app/globals.css 出現。職業色、門檻色由主題素材對照表傳給元件。</p>
      <ColorGrid title="用途色" tokens={SEMANTIC_COLORS} />
      <ColorGrid title="職業色" tokens={JOB_COLORS} />
      <ColorGrid title="資金門檻色" tokens={TIER_COLORS} />
      <ColorGrid title="原始色" tokens={PRIMITIVE_COLORS} />
    </Section>
  );
}

export function TypeSection() {
  return (
    <Section id="type" title="字">
      <div className="flex flex-col gap-4">
        {TYPE_TOKENS.map((token) => (
          <TokenSample key={token.name} name={token.name}>
            <p className={cx("m-0", token.className)}>轉生地圖 80–120 萬 Reborn</p>
          </TokenSample>
        ))}
      </div>
    </Section>
  );
}

export function SpacingSection() {
  return (
    <Section id="spacing" title="間距">
      <div className="flex flex-wrap items-end gap-6">
        {SPACING_TOKENS.map((token) => (
          <TokenSample key={token.name} name={token.name}>
            <div className={cx("h-8 rounded-pill bg-action-primary", token.className)} />
          </TokenSample>
        ))}
      </div>
    </Section>
  );
}

export function RadiusSection() {
  return (
    <Section id="radius" title="圓角">
      <div className="flex flex-wrap gap-6">
        {RADIUS_TOKENS.map((token) => (
          <TokenSample key={token.name} name={token.name}>
            <div className={cx("size-24 bg-tab shadow-[inset_0_0_0_3px_var(--sky-600)]", token.className)} />
          </TokenSample>
        ))}
      </div>
    </Section>
  );
}

export function ShadowSection() {
  return (
    <Section id="shadow" title="陰影">
      <div className="flex flex-wrap gap-8">
        {SHADOW_TOKENS.map((token) => (
          <TokenSample key={token.name} name={token.name}>
            <div className={cx("size-24 rounded-card bg-surface", token.className)} />
          </TokenSample>
        ))}
      </div>
    </Section>
  );
}
