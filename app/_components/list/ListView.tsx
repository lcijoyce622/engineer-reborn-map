"use client";

import { Suspense, useState } from "react";
import type { Brand } from "@/lib/brands/types";
import { SearchParamsReader } from "../SearchParamsReader";
import { useBrandUrl } from "../brand/useBrandUrl";
import { useFilterUrl } from "../filters/useFilterUrl";
import { ListScreen } from "./ListScreen";

/**
 * 打包出來的 HTML 是「沒篩選的完整清單」(還沒讀到網址時 search 是空的);
 * 進到瀏覽器讀到網址後,同一個清單畫面套用網址上的篩選和面板,不重建。
 */
export function ListView({ brands }: { brands: Brand[] }) {
  /** null = 還沒讀到網址 */
  const [search, setSearch] = useState<string | null>(null);
  const { filter, updateFilter } = useFilterUrl(search ?? "");
  const { brand, openBrand, closeBrand } = useBrandUrl(brands, search ?? "");
  return (
    <>
      <Suspense fallback={null}>
        <SearchParamsReader onRead={setSearch} />
      </Suspense>
      <ListScreen
        brands={brands}
        filter={filter}
        brand={brand}
        urlReady={search !== null}
        onUpdateFilter={updateFilter}
        onOpenBrand={openBrand}
        onCloseBrand={closeBrand}
      />
    </>
  );
}
