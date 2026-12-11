"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { Brand } from "@/lib/brands/types";

/** 網址上開著的品牌:`?brand=<id>`(docs/tech-v1.md「網址」) */
export const BRAND_PARAM = "brand";

/** 網址上的品牌 id;在品牌清單裡找不到就當沒開 */
export function brandIdFrom(params: URLSearchParams, brands: Brand[]): string | null {
  const id = params.get(BRAND_PARAM);
  return id && brands.some((brand) => brand.id === id) ? id : null;
}

function searchOf(params: URLSearchParams): string {
  const search = params.toString();
  return search ? `?${search}` : "";
}

/**
 * 面板開關跟網址同步。
 * 打開記一筆歷史(按上一頁先關面板);關閉時,如果這筆是自己推的、而且拿掉 brand 後的網址跟推之前一樣,
 * 就退回上一筆,不留重複的歷史;其他情況(打開分享網址、開著面板時改過篩選)直接改掉目前這筆。
 * 改網址第一個參數一律傳 null:傳 history.state 會帶 Next 的內部標記,Next 就不更新 useSearchParams。
 */
export function useBrandUrl(brands: Brand[]) {
  const params = useSearchParams();
  const brand = useMemo(() => {
    const id = brandIdFrom(new URLSearchParams(params.toString()), brands);
    return brands.find((item) => item.id === id) ?? null;
  }, [params, brands]);
  /** 自己推歷史之前的 search;null = 這次打開不是自己推的 */
  const pushedFromRef = useRef<string | null>(null);

  useEffect(() => {
    // 使用者自己按上一頁把面板關掉時,推過的紀錄就作廢
    if (brand === null) pushedFromRef.current = null;
  }, [brand]);

  const openBrand = useCallback((id: string) => {
    const next = new URLSearchParams(window.location.search);
    const isOpen = next.has(BRAND_PARAM);
    next.set(BRAND_PARAM, id);
    if (isOpen) {
      window.history.replaceState(null, "", searchOf(next));
      return;
    }
    pushedFromRef.current = window.location.search;
    window.history.pushState(null, "", searchOf(next));
  }, []);

  const closeBrand = useCallback(() => {
    const next = new URLSearchParams(window.location.search);
    next.delete(BRAND_PARAM);
    const target = searchOf(next);
    const pushedFrom = pushedFromRef.current;
    pushedFromRef.current = null;
    if (pushedFrom !== null && pushedFrom === target) {
      window.history.back();
      return;
    }
    window.history.replaceState(null, "", target || window.location.pathname);
  }, []);

  return { brand, openBrand, closeBrand };
}
