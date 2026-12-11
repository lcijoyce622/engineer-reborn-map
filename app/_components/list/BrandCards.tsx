"use client";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { META_SEPARATOR } from "@/lib/brands/constants";
import { moneyTierOf } from "@/lib/brands/derive";
import { formatMoney } from "@/lib/brands/format";
import { theme } from "@/theme";
import { fillCopy } from "../fillCopy";
import type { BrandListProps } from "./BrandTable";

const { list, brand: brandCopy } = theme.copy;
const { jobs, tiers } = theme.assets;

/** 手機版卡片列表(767px 以下才顯示);卡片是按鈕,裡面只放 span */
export function BrandCards({ brands, selectedId, onSelect }: BrandListProps) {
  return (
    <ul className="flex flex-col gap-4 pl-3 md:hidden">
      {brands.map((brand) => {
        const job = jobs[brand.industry];
        const tier = tiers[moneyTierOf(brand)];
        return (
          <li key={brand.id}>
            <Card
              interactive
              selected={brand.id === selectedId}
              onClick={() => onSelect(brand.id)}
              ribbon={job.label}
              data-brand-id={brand.id}
              className="w-full"
            >
              <span className="line-clamp-2 type-title" data-card-name>
                {brand.name}
              </span>
              <span>
                <Tag accent={`var(${tier.colorVar})`} edge={`var(${tier.edgeVar})`} icon={<Icon src={tier.icon} alt="" width={24} />}>
                  {tier.label}
                </Tag>
              </span>
              <span className="type-body-sm text-secondary">
                {brand.locations[0].city}
                {META_SEPARATOR}
                {fillCopy(list.cardFranchiseFee, { amount: formatMoney(brand.fees.franchiseFee) })}
              </span>
              <span className="flex items-baseline gap-2">
                <span className="type-caption text-secondary">{brandCopy.totalInvestment}</span>
                <span className="type-money">{formatMoney(brand.fees.totalInvestment)}</span>
              </span>
              {brand.freshness.status === "stale" ? (
                <span data-stale className="type-caption text-error">
                  {list.stale}
                </span>
              ) : null}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
