"use client";

import { Suspense } from "react";
import type { Brand } from "@/lib/brands/types";
import { useBrandUrl } from "../brand/useBrandUrl";
import { useFilterUrl } from "../filters/useFilterUrl";
import { EMPTY_FILTER } from "../filters/filterParams";
import { ListScreen } from "./ListScreen";

const noop = () => {};

function ListWithUrl({ brands }: { brands: Brand[] }) {
  const { filter, updateFilter } = useFilterUrl();
  const { brand, openBrand, closeBrand } = useBrandUrl(brands);
  return <ListScreen brands={brands} filter={filter} brand={brand} onUpdateFilter={updateFilter} onOpenBrand={openBrand} onCloseBrand={closeBrand} />;
}

/**
 * 打包出來的 HTML 是「沒篩選的完整清單」(Suspense 的等待畫面);
 * 進到瀏覽器讀到網址後才套用網址上的篩選和面板。
 */
export function ListView({ brands }: { brands: Brand[] }) {
  return (
    <Suspense
      fallback={<ListScreen brands={brands} filter={EMPTY_FILTER} brand={null} onUpdateFilter={noop} onOpenBrand={noop} onCloseBrand={noop} />}
    >
      <ListWithUrl brands={brands} />
    </Suspense>
  );
}
