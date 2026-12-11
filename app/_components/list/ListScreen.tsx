"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_BRAND_SORT, type BrandSort } from "@/lib/brands/constants";
import { matchesFilter, sortBrands } from "@/lib/brands/derive";
import type { Brand, BrandFilter } from "@/lib/brands/types";
import { theme } from "@/theme";
import { BrandPanel } from "../brand/BrandPanel";
import { fillCopy } from "../fillCopy";
import { FilterPanel } from "../filters/FilterPanel";
import { MobileFilterDialog } from "../filters/MobileFilterDialog";
import { EMPTY_FILTER, countActiveFilters, toggleIndustry, toggleTier } from "../filters/filterParams";
import { BrandCards } from "./BrandCards";
import { BrandTable } from "./BrandTable";
import { BOTTOM_TABS_HEIGHT } from "../shell/navItems";
import { EmptyResult } from "./EmptyResult";
import { ListToolbar } from "./ListToolbar";

const { filters, list } = theme.copy;

export type ListScreenProps = {
  brands: Brand[];
  filter: BrandFilter;
  brand: Brand | null;
  /** 讀到網址了沒;還沒讀到時 filter 是沒篩選 */
  urlReady: boolean;
  onUpdateFilter: (update: (current: BrandFilter) => BrandFilter) => void;
  onOpenBrand: (id: string) => void;
  onCloseBrand: () => void;
};

/** 清單頁畫面:網址狀態由上層傳進來,這裡只管排序、搜尋框文字和篩選整頁的開關 */
export function ListScreen({ brands, filter, brand, urlReady, onUpdateFilter, onOpenBrand, onCloseBrand }: ListScreenProps) {
  const [sort, setSort] = useState<BrandSort>(DEFAULT_BRAND_SORT);
  const [queryText, setQueryText] = useState(filter.query);
  // 第一次讀到網址時,搜尋框帶入網址上的搜尋字(React 文件「props 改變時調整 state」);
  // 讀到之前已經打了字就以打的為準(打字時網址也已經改成打的字),之後搜尋框都以使用者輸入為準
  const [queryFromUrlApplied, setQueryFromUrlApplied] = useState(urlReady);
  if (urlReady && !queryFromUrlApplied) {
    setQueryFromUrlApplied(true);
    if (queryText === "") setQueryText(filter.query);
  }
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  /** 最後點開的品牌;面板開著時可以再點別列,關閉時焦點要回到最後點的那列 */
  const lastOpenedIdRef = useRef<string | null>(null);

  useEffect(() => {
    // 面板共用元件只記得「第一次打開前」的焦點,這裡在它之後再把焦點放到最後點的那列
    if (brand !== null) return;
    const id = lastOpenedIdRef.current;
    lastOpenedIdRef.current = null;
    if (id === null) return;
    const targets = document.querySelectorAll<HTMLElement>(`button[data-brand-id="${CSS.escape(id)}"]`);
    Array.from(targets).find((el) => el.offsetParent !== null)?.focus();
  }, [brand]);

  const openBrand = (id: string) => {
    lastOpenedIdRef.current = id;
    onOpenBrand(id);
  };

  const effective = useMemo(() => ({ ...filter, query: queryText }), [filter, queryText]);
  const visible = useMemo(() => sortBrands(brands.filter((b) => matchesFilter(b, effective)), sort), [brands, effective, sort]);
  const countFor = (candidate: BrandFilter) => brands.filter((b) => matchesFilter(b, { ...candidate, query: queryText })).length;

  const summary = { match: visible.length, total: brands.length };
  const clear = () => {
    setQueryText("");
    onUpdateFilter(() => EMPTY_FILTER);
  };
  const changeQuery = (value: string) => {
    setQueryText(value);
    onUpdateFilter((current) => ({ ...current, query: value }));
  };

  return (
    // 電腦版高度固定成一個畫面(扣掉頂欄 4rem 和頁尾約 5.125rem),篩選和表格各自捲動,捲表格時篩選和頂欄一直看得到
    <main data-url-ready={urlReady || undefined} className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-6 md:h-[calc(100dvh-9.125rem)] md:min-h-96 md:overflow-hidden md:px-6">
      <aside aria-label={filters.label} className="hidden w-72 shrink-0 md:block md:overflow-y-auto">
        <FilterPanel
          filter={filter}
          onToggleIndustry={(id) => onUpdateFilter((current) => toggleIndustry(current, id))}
          onToggleTier={(id) => onUpdateFilter((current) => toggleTier(current, id))}
          summary={summary}
          onClear={clear}
        />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-4 md:min-h-0">
        <h1 className="type-heading">{list.heading}</h1>
        <p className="type-body-sm md:hidden" data-filter-count>
          {fillCopy(filters.count, summary)}
        </p>
        <ListToolbar
          query={queryText}
          onQueryChange={changeQuery}
          sort={sort}
          onSortChange={setSort}
          onOpenFilters={() => setIsFilterDialogOpen(true)}
          activeFilterCount={countActiveFilters(filter)}
        />
        {visible.length === 0 ? (
          <EmptyResult onClear={clear} />
        ) : (
          <>
            <BrandTable brands={visible} selectedId={brand?.id ?? null} onSelect={openBrand} />
            <BrandCards brands={visible} selectedId={brand?.id ?? null} onSelect={openBrand} />
          </>
        )}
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
