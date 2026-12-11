"use client";

import { Suspense, useState } from "react";
import type { Brand } from "@/lib/brands/types";
import { SearchParamsReader } from "../SearchParamsReader";
import { useBrandUrl } from "../brand/useBrandUrl";
import { useFilterUrl } from "../filters/useFilterUrl";
import { MapScreen } from "./MapScreen";

/**
 * 打包出來的 HTML 只有地圖底色和載入文字(地圖程式只在瀏覽器跑);
 * 進到瀏覽器讀到網址後,同一個地圖畫面套用網址上的篩選和面板,不重建。
 */
export function MapView({ brands }: { brands: Brand[] }) {
  /** null = 還沒讀到網址 */
  const [search, setSearch] = useState<string | null>(null);
  const { filter, updateFilter } = useFilterUrl(search ?? "");
  const { brand, openBrand, closeBrand } = useBrandUrl(brands, search ?? "");
  return (
    <>
      <Suspense fallback={null}>
        <SearchParamsReader onRead={setSearch} />
      </Suspense>
      <MapScreen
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
