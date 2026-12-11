"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { moneyTierOf } from "@/lib/brands/derive";
import { formatMoney } from "@/lib/brands/format";
import type { Brand } from "@/lib/brands/types";
import { theme } from "@/theme";

const { jobs, tiers } = theme.assets;

/** 地圖點的小卡:職業緞帶、品牌名、資金門檻、總投資,按鈕打開詳細面板 */
export function BrandPopupCard({ brand, onOpenBrand }: { brand: Brand; onOpenBrand: (id: string) => void }) {
  const job = jobs[brand.industry];
  const tier = tiers[moneyTierOf(brand)];
  return (
    <Card ribbon={job.label} data-map-card className="w-72">
      <span className="line-clamp-2 type-title" data-card-name>
        {brand.name}
      </span>
      <span>
        <Tag accent={`var(${tier.colorVar})`} edge={`var(${tier.edgeVar})`} icon={<Icon src={tier.icon} alt="" width={24} />}>
          {tier.label}
        </Tag>
      </span>
      <span className="flex items-baseline gap-2">
        <span className="type-caption text-secondary">{theme.copy.brand.totalInvestment}</span>
        <span className="type-money">{formatMoney(brand.fees.totalInvestment)}</span>
      </span>
      <Button onClick={() => onOpenBrand(brand.id)}>{theme.copy.map.viewDetail}</Button>
    </Card>
  );
}
