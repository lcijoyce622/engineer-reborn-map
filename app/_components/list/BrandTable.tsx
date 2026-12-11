"use client";

import { cx } from "@/components/ui/cx";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { moneyTierOf } from "@/lib/brands/derive";
import { formatMoney, formatStoreCount, isMoneyDisclosed } from "@/lib/brands/format";
import type { Brand, Money } from "@/lib/brands/types";
import { theme } from "@/theme";

const { list } = theme.copy;
const { jobs, tiers } = theme.assets;

const CELL = "border-t border-default px-2 py-2 align-middle type-body-sm tabular-nums";
/** 金額、縣市、標籤不折行:七欄擠在電腦寬度時,「未公開」「150–250 萬」被拆成兩行很難讀 */
const NOWRAP_CELL = cx(CELL, "whitespace-nowrap");
const HEAD = "sticky top-0 z-[1] bg-tab px-2 py-2 text-left type-caption font-extrabold whitespace-nowrap text-[var(--sky-600)]";

export type BrandListProps = {
  brands: Brand[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function MoneyCell({ money }: { money: Money | undefined }) {
  return <td className={cx(NOWRAP_CELL, !isMoneyDisclosed(money) && "text-secondary")}>{formatMoney(money)}</td>;
}

/** 電腦版表格(768px 以上才顯示) */
export function BrandTable({ brands, selectedId, onSelect }: BrandListProps) {
  return (
    <div className="hidden min-h-0 flex-1 overflow-auto rounded-card bg-surface shadow-[inset_0_0_0_2px_var(--cream-300),var(--shadow-raised)] md:block">
      <table className="w-full border-separate border-spacing-0">
        <thead>
          <tr>
            {[list.colName, list.colJob, list.colTier, list.colFranchiseFee, list.colTotalInvestment, list.colStoreCount, list.colCity].map((label) => (
              <th key={label} scope="col" className={HEAD}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {brands.map((brand) => {
            const job = jobs[brand.industry];
            const tier = tiers[moneyTierOf(brand)];
            return (
              <tr
                key={brand.id}
                data-brand-id={brand.id}
                data-selected={brand.id === selectedId ? "true" : undefined}
                onClick={(e) => {
                  // 先把焦點移到品牌名按鈕,關面板時焦點才回得來
                  e.currentTarget.querySelector<HTMLButtonElement>("button[data-brand-id]")?.focus();
                  onSelect(brand.id);
                }}
                className="cursor-pointer hover:bg-tab data-[selected=true]:bg-[var(--gold-100)]"
              >
                <td className={CELL}>
                  <button
                    type="button"
                    data-brand-id={brand.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(brand.id);
                    }}
                    className="max-w-48 text-left type-title break-words"
                  >
                    {brand.name}
                  </button>
                  {brand.freshness.status === "stale" ? (
                    <span data-stale className="block type-caption text-error">
                      {list.stale}
                    </span>
                  ) : null}
                </td>
                <td className={NOWRAP_CELL}>
                  <Tag accent={`var(${job.colorVar})`} edge={`var(${job.edgeVar})`} icon={<Icon src={job.icon} alt="" width={24} />}>
                    {job.label}
                  </Tag>
                </td>
                <td className={NOWRAP_CELL}>
                  <Tag accent={`var(${tier.colorVar})`} edge={`var(${tier.edgeVar})`} icon={<Icon src={tier.icon} alt="" width={24} />}>
                    {tier.label}
                  </Tag>
                </td>
                <MoneyCell money={brand.fees.franchiseFee} />
                <MoneyCell money={brand.fees.totalInvestment} />
                <td className={CELL}>{formatStoreCount(brand.storeCount)}</td>
                <td className={NOWRAP_CELL}>{brand.locations[0].city}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
