import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/FilterChip";
import { Icon } from "@/components/ui/Icon";
import { INDUSTRY_IDS, MONEY_TIER_IDS, theme, type IndustryId, type MoneyTier } from "@/theme";
import type { BrandFilter } from "@/lib/brands/types";
import { fillCopy } from "../fillCopy";

const PERCENT = 100;
const FACE_SIZE = 32;

export type FilterPanelProps = {
  filter: BrandFilter;
  onToggleIndustry: (id: IndustryId) => void;
  onToggleTier: (id: MoneyTier) => void;
  /** 有給才顯示「符合 N / 全部 M」和進度條 */
  summary?: { match: number; total: number };
  /** 有給才放「清除篩選」 */
  onClear?: () => void;
};

const { filters } = theme.copy;
const { jobs, tiers, ui } = theme.assets;

/** 職業和資金門檻兩組可複選的按鈕;網址、狀態由呼叫的頁面管 */
export function FilterPanel({ filter, onToggleIndustry, onToggleTier, summary, onClear }: FilterPanelProps) {
  const percent = summary && summary.total > 0 ? Math.round((summary.match / summary.total) * PERCENT) : 0;
  const badge = <Icon src={ui.star} alt="" width={24} />;
  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="mb-3 flex items-center gap-2 type-title">
          <Icon src={ui.swords} alt="" width={24} />
          {filters.jobsTitle}
        </legend>
        <div className="flex flex-wrap gap-2">
          {INDUSTRY_IDS.map((id) => {
            const job = jobs[id];
            return (
              <FilterChip
                key={id}
                pressed={filter.industries.includes(id)}
                onPressedChange={() => onToggleIndustry(id)}
                accent={`var(${job.colorVar})`}
                edge={`var(${job.edgeVar})`}
                icon={<Icon src={job.icon} alt="" width={28} />}
                badge={badge}
              >
                {job.label}
              </FilterChip>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 flex items-center gap-2 type-title">
          <Icon src={ui.moneyBag} alt="" width={24} />
          {filters.tiersTitle}
        </legend>
        <div className="flex flex-wrap gap-2">
          {MONEY_TIER_IDS.map((id) => {
            const tier = tiers[id];
            return (
              <FilterChip
                key={id}
                pressed={filter.tiers.includes(id)}
                onPressedChange={() => onToggleTier(id)}
                accent={`var(${tier.colorVar})`}
                edge={`var(${tier.edgeVar})`}
                icon={<Icon src={tier.icon} alt="" width={28} />}
                badge={badge}
              >
                {tier.label}
              </FilterChip>
            );
          })}
        </div>
      </fieldset>
      {summary ? (
        <div data-filter-summary>
          <p className="type-body-sm" data-filter-count>
            {fillCopy(filters.count, summary)}
          </p>
          <div aria-hidden className="relative mt-2 h-3 rounded-pill bg-surface-sunken">
            <span className="block h-full rounded-pill bg-action-primary" style={{ width: `${percent}%` }} />
            <span className="absolute top-1/2 -translate-y-1/2" style={{ left: `calc(${percent}% - ${FACE_SIZE / 2}px)` }}>
              <Icon src={ui.starFace} alt="" width={FACE_SIZE} />
            </span>
          </div>
        </div>
      ) : null}
      {onClear ? (
        <Button variant="secondary" size="sm" onClick={onClear} className="self-start">
          {filters.clear}
        </Button>
      ) : null}
    </div>
  );
}
