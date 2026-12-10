import { Icon } from "@/components/ui/Icon";
import { INDUSTRY_IDS, MONEY_TIER_IDS, theme, type UiAssetName } from "@/theme";
import { Section } from "./Section";

const UI_NAMES: readonly UiAssetName[] = ["starFace", "star", "medallion", "crown", "coin", "sparkle", "swords", "moneyBag"];

export function IconSection() {
  const { jobs, tiers, ui, hero, logo } = theme.assets;
  return (
    <Section id="icons" title="圖示">
      <p className="type-body-sm text-secondary">職業圖示用三種大小:篩選按鈕 24、地圖點 30、詳細面板 48。圖片載不到時顯示職業名稱。</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
        {INDUSTRY_IDS.map((id) => (
          <figure key={id} data-icon-job={id} className="m-0 flex flex-col items-center gap-2 rounded-card bg-surface p-3">
            <div className="flex items-end gap-3">
              {[24, 30, 48].map((size) => (
                <Icon key={size} src={jobs[id].icon} alt={jobs[id].label} width={size} />
              ))}
            </div>
            <figcaption className="type-caption">{jobs[id].label}</figcaption>
          </figure>
        ))}
      </div>
      <h3 className="type-title">資金門檻</h3>
      <div className="flex flex-wrap gap-4">
        {MONEY_TIER_IDS.map((id) => (
          <figure key={id} className="m-0 flex flex-col items-center gap-2 rounded-card bg-surface p-3">
            <div className="flex items-end gap-3">
              <Icon src={tiers[id].icon} alt={tiers[id].label} width={16} />
              <Icon src={tiers[id].icon} alt={tiers[id].label} width={32} />
            </div>
            <figcaption className="type-caption">{tiers[id].label}</figcaption>
          </figure>
        ))}
      </div>
      <h3 className="type-title">介面裝飾、開場角色、logo</h3>
      <div className="flex flex-wrap items-end gap-4">
        {UI_NAMES.map((name) => (
          <figure key={name} className="m-0 flex flex-col items-center gap-2">
            <Icon src={ui[name]} alt={name} width={32} />
            <figcaption>
              <code className="type-caption text-secondary">{name}</code>
            </figcaption>
          </figure>
        ))}
        <figure className="m-0 flex flex-col items-center gap-2">
          <Icon src={logo} alt="網站 logo" width={28} />
          <figcaption>
            <code className="type-caption text-secondary">logo</code>
          </figcaption>
        </figure>
        <figure className="m-0 flex flex-col items-center gap-2">
          <Icon src={hero} alt="開場角色" width={240} height={360} />
          <figcaption>
            <code className="type-caption text-secondary">hero</code>
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
