"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { BrandFilter } from "@/lib/brands/types";
import { FILTER_PARAM, filterFromSearchParams, filterToSearchParams } from "./filterParams";

/**
 * 篩選條件跟網址同步:讀 useSearchParams,改的時候用 history.replaceState(不重新載入、不多記歷史)。
 * update 拿到的 current 每次從 window.location 重新解析(連點兩下時 hook 的值還沒更新);
 * 只改 industry、tier、q 三個參數,其他參數(brand)原樣保留。
 * 第一個參數一律傳 null:傳 history.state 會帶 Next 的內部標記,Next 就不更新 useSearchParams。
 */
export function useFilterUrl() {
  const params = useSearchParams();
  const filter = useMemo(() => filterFromSearchParams(new URLSearchParams(params.toString())), [params]);

  const updateFilter = useCallback((update: (current: BrandFilter) => BrandFilter) => {
    const current = new URLSearchParams(window.location.search);
    const next = update(filterFromSearchParams(current));
    for (const key of Object.values(FILTER_PARAM)) current.delete(key);
    for (const [key, value] of filterToSearchParams(next)) current.set(key, value);
    const search = current.toString();
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  }, []);

  return { filter, updateFilter };
}
