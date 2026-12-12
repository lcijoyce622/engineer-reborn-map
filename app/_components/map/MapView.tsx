"use client";

import { Suspense, useState } from "react";
import type { Brand } from "@/lib/brands/types";
import { SearchParamsReader } from "../SearchParamsReader";
import { useBrandUrl } from "../brand/useBrandUrl";
import { useFilterUrl } from "../filters/useFilterUrl";
import { IntroDialog } from "../intro/IntroDialog";
import { useIntro } from "../intro/useIntro";
import { MapScreen } from "./MapScreen";

/**
 * 打包出來的 HTML 只有地圖底色和載入文字(地圖程式只在瀏覽器跑);
 * 進到瀏覽器讀到網址後,同一個地圖畫面套用網址上的篩選和面板,不重建。
 * 開場也掛在這裡:只有地圖頁會跳。
 */
export function MapView({ brands, jobCount }: { brands: Brand[]; jobCount: number }) {
  /** null = 還沒讀到網址 */
  const [search, setSearch] = useState<string | null>(null);
  const { filter, updateFilter } = useFilterUrl(search ?? "");
  const { brand, openBrand, closeBrand } = useBrandUrl(brands, search ?? "");
  const intro = useIntro();
  return (
    <>
      <Suspense fallback={null}>
        <SearchParamsReader onRead={setSearch} />
      </Suspense>
      <MapScreen
        brands={brands}
        filter={filter}
        // 開場關掉前不開品牌面板:從分享連結第一次進站時先看開場(兩個框同時開會搶 Esc 和焦點)
        brand={intro.status === "dismissed" ? brand : null}
        urlReady={search !== null}
        onUpdateFilter={updateFilter}
        onOpenBrand={openBrand}
        onCloseBrand={closeBrand}
      />
      <IntroDialog open={intro.status === "showing"} jobCount={jobCount} onDismiss={intro.dismiss} />
    </>
  );
}
