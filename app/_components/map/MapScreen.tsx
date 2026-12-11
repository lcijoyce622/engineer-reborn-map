"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { matchesFilter } from "@/lib/brands/derive";
import type { Brand, BrandFilter } from "@/lib/brands/types";
import { theme } from "@/theme";
import { BrandPanel } from "../brand/BrandPanel";
import { fillCopy } from "../fillCopy";
import { FilterPanel } from "../filters/FilterPanel";
import { MobileFilterDialog } from "../filters/MobileFilterDialog";
import { EMPTY_FILTER, countActiveFilters, filterToSearchParams, toggleIndustry, toggleTier } from "../filters/filterParams";
import { ROUTES } from "../links";
import { BOTTOM_TABS_HEIGHT } from "../shell/navItems";
import { EmptyResult } from "../list/EmptyResult";
import { useIsMobile } from "../useIsMobile";
import { MapFailed, MapLoading, MapToListLink } from "./MapOverlays";
import { nextMapStatus, type MapStatus, type MapTileEvent } from "./mapStatus";

// Leaflet 會直接讀 window,只能在瀏覽器載入。地圖程式還沒載好時顯示載入中(打包出來的頁面就有);
// 載好就拿掉,不等圖磚:網路慢時點先出來,底圖晚一點補上
const BrandMap = dynamic(() => import("./BrandMap"), { ssr: false, loading: () => <MapLoading /> });

const { filters, map } = theme.copy;

export type MapScreenProps = {
  brands: Brand[];
  filter: BrandFilter;
  brand: Brand | null;
  /** 讀到網址了沒;還沒讀到時 filter 是沒篩選 */
  urlReady: boolean;
  onUpdateFilter: (update: (current: BrandFilter) => BrandFilter) => void;
  onOpenBrand: (id: string) => void;
  onCloseBrand: () => void;
};

/** 地圖頁畫面:網址狀態由上層傳進來,這裡只管地圖載入狀態和篩選整頁的開關 */
export function MapScreen({ brands, filter, brand, urlReady, onUpdateFilter, onOpenBrand, onCloseBrand }: MapScreenProps) {
  const isMobile = useIsMobile();
  const [mapStatus, setMapStatus] = useState<MapStatus>("loading");
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const onStatus = useCallback((event: MapTileEvent) => setMapStatus((current) => nextMapStatus(current, event)), []);

  useEffect(() => {
    // 面板共用元件只記得「第一次打開前」的焦點;面板開著時換點別的點,關掉後焦點要回到畫面上的那張小卡
    if (brand !== null) return;
    document.querySelector<HTMLElement>(".leaflet-popup [data-map-card] button")?.focus();
  }, [brand]);

  const visible = useMemo(() => brands.filter((b) => matchesFilter(b, filter)), [brands, filter]);
  const countFor = (candidate: BrandFilter) => brands.filter((b) => matchesFilter(b, candidate)).length;
  const summary = { match: visible.length, total: brands.length };
  const clear = () => onUpdateFilter(() => EMPTY_FILTER);
  const params = filterToSearchParams(filter).toString();
  const listHref = params ? `${ROUTES.list}?${params}` : ROUTES.list;
  const activeFilterCount = countActiveFilters(filter);

  return (
    // 電腦版高度跟清單頁一樣扣掉頂欄 4rem 和頁尾約 5.125rem;手機地圖區扣掉頂欄 3.25rem(h-13)和底部分頁 4rem(h-16)
    <main data-url-ready={urlReady || undefined} className="flex w-full md:mx-auto md:h-[calc(100dvh-9.125rem)] md:min-h-96 md:max-w-7xl md:gap-6 md:px-6 md:py-6">
      <aside aria-label={filters.label} className="hidden w-72 shrink-0 md:block md:overflow-y-auto">
        <FilterPanel
          filter={filter}
          onToggleIndustry={(id) => onUpdateFilter((current) => toggleIndustry(current, id))}
          onToggleTier={(id) => onUpdateFilter((current) => toggleTier(current, id))}
          summary={summary}
          onClear={clear}
        />
      </aside>
      <div
        data-map-area
        role="region"
        aria-label={map.regionLabel}
        className="relative isolate h-[calc(100dvh-3.25rem-4rem)] min-w-0 flex-1 overflow-hidden bg-surface-sunken md:h-auto md:rounded-card"
      >
        <BrandMap brands={visible} isMobile={isMobile} onOpenBrand={onOpenBrand} onStatus={onStatus} />
        {mapStatus === "failed" ? <MapFailed listHref={listHref} /> : null}
        {visible.length === 0 && mapStatus !== "failed" ? (
          <div className="absolute inset-0 z-[1050] flex items-center justify-center p-4">
            <EmptyResult onClear={clear} />
          </div>
        ) : null}
        <MapToListLink listHref={listHref} />
        {/* 定位寫在外層:按鈕樣式自己帶 relative,會蓋掉同一串裡的 absolute */}
        <div className="absolute top-3 right-3 z-[1000] md:hidden">
          <Button variant="secondary" size="sm" data-map-filter-button onClick={() => setIsFilterDialogOpen(true)}>
            {activeFilterCount > 0 ? fillCopy(filters.openWithCount, { count: activeFilterCount }) : filters.open}
          </Button>
        </div>
      </div>
      <MobileFilterDialog
        open={isFilterDialogOpen}
        onClose={() => setIsFilterDialogOpen(false)}
        filter={filter}
        onApply={(next) => onUpdateFilter((current) => ({ ...current, industries: next.industries, tiers: next.tiers }))}
        countFor={countFor}
      />
      <BrandPanel brand={brand} onClose={onCloseBrand} sheetBottomInset={BOTTOM_TABS_HEIGHT} />
    </main>
  );
}
