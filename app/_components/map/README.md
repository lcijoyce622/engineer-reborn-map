# app/_components/map

地圖頁(`/`)的畫面層:Leaflet 地圖、品牌點和合併點、小卡、載入中和載入失敗、改看清單。

## 檔案

- `MapView.tsx`:持有讀到的網址參數,接篩選(`useFilterUrl`)和面板(`useBrandUrl`);讀到之後 `main` 帶 `data-url-ready`。掛開場(`useIntro`、`IntroDialog`):開場關掉前不開品牌面板。
- `MapScreen.tsx`:版面(電腦左側篩選、右側地圖區;手機地圖區佔滿頂欄和底部分頁之間),持有圖磚狀態和手機篩選整頁的開關;用 `next/dynamic`(`ssr: false`)載入 `BrandMap`,還沒載好時顯示 `MapLoading`,載好就拿掉(不等圖磚)。
- `BrandMap.tsx`:Leaflet 地圖(只在瀏覽器跑):台灣全島開場、圖磚事件、點合併;電腦點了開小卡,手機點了直接開面板。引入 Leaflet、點合併套件的 `MarkerCluster.css` 和 `map.css`。
- `BrandPopupCard.tsx`:小卡(職業緞帶、品牌名、資金門檻、總投資、「查看職業詳情」)。
- `MapOverlays.tsx`:載入中(`data-map-loading`)、載入失敗(`data-map-failed`)、常駐「改看清單」(`data-map-to-list`)。
- `mapIcons.ts`:`brandPinIcon(industry)`(職業色水滴)、`clusterIcon(cluster)`(紅色數字,≥ `CROWN_MIN_COUNT` 戴皇冠)。
- `mapStatus.ts`:`nextMapStatus(status, event)`,圖磚 `loading → ready / failed`;只決定要不要顯示載入失敗。
- `mapConfig.ts`:圖磚網址、來源標示、台灣範圍、最大縮放、皇冠門檻。
- `map.css`:地圖點、合併點、小卡外殼的樣式(只跟著地圖程式載入)。

## 對外的接口

`MapView({ brands, jobCount })`(給 `app/page.tsx`;`jobCount` 是開場「偵測到 N 種」的 N)。

## 改的時候注意

- 地圖程式只能從 `MapScreen` 的 `dynamic` 載入;其他頁面引用這個資料夾裡有 Leaflet 的檔,清單頁就會下載地圖程式(`tests/e2e/map.spec.ts` UI-06 會擋)。
- Leaflet 的圖層和控制項 z-index 是 400～1000:地圖區外層要 `isolate`,疊在地圖上的層用 `z-[1000]` 以上,才不會蓋過面板、也不會被地圖蓋住。
- 圖示的 HTML 字串只放主題素材和數字,不放品牌名這類爬來的文字;品牌名用 `Marker` 的 `title`(Leaflet 設成屬性)。
- `Marker` 的 `position` 要每次給同一個陣列(`positionOf`):給新陣列會讓點合併套件把點拿掉再放回去,開著的小卡被關掉、攤開的點縮回去。
- 疊在地圖上的按鈕、連結,定位(`absolute`)寫在外層 `div`:按鈕樣式自帶 `relative`,寫在同一串會蓋掉 `absolute`。
- 手機地圖區高度扣掉頂欄 `h-13` 和底部分頁 `h-16`,面板離底用 `shell/navItems.ts` 的 `BOTTOM_TABS_HEIGHT`;改外框高度要一起改(`docs/pitfalls.md`)。
- 改完跑 `npx vitest run tests/unit/map-status.test.ts` 和 `npx playwright test tests/e2e/map.spec.ts`。
