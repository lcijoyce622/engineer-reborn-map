import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { theme } from "@/theme";

const { map, mapError } = theme.copy;

// 疊在地圖區上的層:z-index 只在地圖區(isolate)裡比,要大於 Leaflet 的圖層(400～700)和控制項(1000),不會蓋過面板

/** 地圖程式和圖磚還在載入:地圖底色加一句文字 */
export function MapLoading() {
  return (
    <div data-map-loading className="absolute inset-0 z-[1100] flex items-center justify-center bg-surface-sunken p-4 text-center type-body text-secondary">
      {theme.copy.loading[0]}
    </div>
  );
}

/** 圖磚載不到:錯誤文字、改看清單、重新載入 */
export function MapFailed({ listHref }: { listHref: string }) {
  return (
    <div data-map-failed className="absolute inset-0 z-[1100] flex items-center justify-center bg-surface-sunken p-4">
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-card bg-surface p-8 text-center shadow-[inset_0_0_0_2px_var(--cream-300)]">
        <Icon src={theme.assets.ui.swords} alt="" width={96} />
        <h2 className="type-title">{map.errorTitle}</h2>
        <p className="type-body">{mapError.body}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={listHref} className={buttonClass()}>
            {mapError.toList}
          </Link>
          <Button variant="secondary" onClick={() => window.location.reload()}>
            {mapError.retry}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** 常駐在地圖左下的「改看清單」(給不方便用地圖的人) */
export function MapToListLink({ listHref }: { listHref: string }) {
  // 定位寫在外層:按鈕樣式自己帶 relative,跟 absolute 寫在同一串時會蓋掉 absolute(docs/pitfalls.md)
  return (
    <div className="absolute bottom-4 left-4 z-[1000]">
      <Link href={listHref} data-map-to-list className={buttonClass({ variant: "secondary", size: "sm" })}>
        {map.toList}
      </Link>
    </div>
  );
}
