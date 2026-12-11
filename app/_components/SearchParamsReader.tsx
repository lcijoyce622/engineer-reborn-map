"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

/**
 * 把 Next 讀到的網址參數(`?` 後面那串)交給上層,自己不畫任何東西。
 * 用的地方外面包 `<Suspense fallback={null}>`,而且只包這一個元件:
 * 畫面本身不放在 Suspense 裡,讀到網址時畫面只更新、不會被拆掉重建。
 */
export function SearchParamsReader({ onRead }: { onRead: (search: string) => void }) {
  const search = useSearchParams().toString();
  useEffect(() => {
    onRead(search);
  }, [search, onRead]);
  return null;
}
