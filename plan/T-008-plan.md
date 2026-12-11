---
ticket: T-008
status: done
size: 大
mode: 放手
branch: feat/T-008-map
verified: tree:47bb63bb4081d769dafbe33a0da6f121dd6d280c
updated: 2026-12-12
---

# T-008 plan:地圖頁

對應的單:T-008(單放在哪:跑 `python3 ~/code/ai-config/hooks/scripts/card_location.py`)。需求、驗收條件、規格檢查都在單上,這裡只寫工程的部分。實作細節在 `.git/task/T-008/brief.md`。

## 契約(工程面)

- 完成條件:單上 AC-1～AC-8 全部通過,加上 `npm run check` 全過、`npm run test:e2e` 全套(打包版)全過、打包後主控台沒有錯誤。
- 不做(工程面):
  - 不改篩選模組(`app/_components/filters/`)和清單模組(`app/_components/list/`)的行為;地圖頁只引用它們。
  - 共用元件 `components/ui/` 只改 `BottomSheet` 加 `bottomInset`(作法 20),其他不動。
  - 不處理圖磚「一直沒回應」的情況(只處理載入失敗);不加自動重試。
  - 不做 CPU 降速的效能測試(AC-7 只模擬網速)。
  - 不換底圖服務、不改 OpenStreetMap 標示以外的地圖控制項。
- 分流:大(新頁面、新流程;改到共用的 `BrandPanel`、`useIsMobile` 位置、主題文案型別、e2e 用的靜態伺服器)。

## 上游對照

- 技術設計「工作拆分」T-008:地圖模組(含手機底部面板;小卡開面板沿用上一張)→ 作法 4～11。
- 技術設計其他段落:
  - 網址 `/` 是地圖、`?brand=` 開面板 → 作法 10、11(沿用 `useBrandUrl`)。
  - 狀態「網站,地圖」`loading → ready` 或 `failed` → 作法 5(`nextMapStatus`)。
  - 出錯「地圖圖磚載不到」→ 作法 9。
  - 可存取性「地圖頁放一個改看清單連結」、「Esc 關閉後焦點回到原本點的地方」→ 作法 9、8。
  - 效能「地圖頁 4 秒內看到點」「地圖程式只在地圖頁載入」→ 作法 10、14,測試 UI-06、UI-10。
  - 安全「OpenStreetMap 標示在地圖右下角」「爬來的文字只當純文字」→ 作法 4、6(品牌名不寫進 HTML 字串)。
- 要先試做:T-001 已做完(react-leaflet 5 + react-leaflet-cluster 4.1.3,`next/dynamic` 關掉伺服器端產生),這張沿用。
- 架構:新檔案都在畫面層 `app/_components/map/`;`useIsMobile` 被第二個模組(地圖)用到,照架構文件搬到 `app/_components/useIsMobile.ts`;給人看的文字放 `theme/default/copy.ts`。
- 畫面:線框圖 `design/mockups/v1.html` 地圖頁、手機頁(地圖),設計圖 `design/mockups/v1-visual.html` 的地圖頁。用到的既有元件:`Card`(粉框、緞帶)、`Tag`、`Button`、`Icon`、`FilterPanel`、`MobileFilterDialog`、`EmptyResult`、`BrandPanel`;token:`--color-job-<id>`、`--color-job-<id>-edge`、`--red-400`、`shadow-raised`、`rounded-card`。新增:地圖點和合併點的樣式(`app/_components/map/map.css`),只隨地圖程式一起載入。

## 作法

1. `app/_components/brand/useIsMobile.ts` → `app/_components/useIsMobile.ts`｜`useIsMobile`｜整檔搬家,內容不變;`BrandPanel.tsx` 的引用改成 `../useIsMobile`｜沿用 `app/_components/brand/useIsMobile.ts:1-17`｜REG-01
2. `app/_components/brand/BrandPanel.tsx`｜`BrandPanel`｜改 `useIsMobile` 的引用路徑;加 prop `sheetBottomInset?: string` 原樣傳給 `BottomSheet` 的 `bottomInset`;手機一打開就是 85% 高,沿用現有行為｜沿用 `BrandPanel.tsx:13-19`｜UI-09、REG-01
3. `theme/types.ts`、`theme/default/copy.ts`｜`ThemeCopy.map`｜新增 `map: { regionLabel: "品牌地圖", viewDetail: "查看職業詳情", toList: "改看清單", errorTitle: "地圖載入失敗" }`;載入中文字用既有 `loading[0]`,錯誤用既有 `mapError`｜沿用 `copy.ts` 的分組寫法｜UI-04、UI-07、UI-12、REG-04
4. `app/_components/map/mapConfig.ts`｜常數｜`TILE_URL`、`TILE_ATTRIBUTION`(`<a href=EXTERNAL_LINKS.osmCopyright>` + `theme.copy.shell.osmCredit`)、`TAIWAN_BOUNDS`、`MAP_MAX_ZOOM = 18`、`CROWN_MIN_COUNT = 10`｜新寫,放 `app/_components/map/`;網址沿用 `app/_components/links.ts` 的 `EXTERNAL_LINKS`｜UI-11
5. `app/_components/map/mapStatus.ts`｜`nextMapStatus(status, event)`｜純函式:`loading` + `tileload` → `ready`;`loading` + `settled`(這一輪沒有任何一張成功)→ `failed`;`ready`、`failed` 收到任何事件都不變｜新寫,放 `app/_components/map/`｜STATE-03
6. `app/_components/map/mapIcons.ts`｜`brandPinIcon(industry)`、`clusterIcon(cluster)`｜`L.divIcon`;點是職業色水滴、裡面用背景圖放職業圖示(圖載不到只剩色塊,不出現破圖);合併點是紅色水滴加數字,數字 ≥ `CROWN_MIN_COUNT` 時加皇冠;HTML 字串只放職業 id 對到的主題素材和數字,不放品牌名;同一職業的圖示只建一次｜沿用 `app/spike-map/_components/SpikeMapClient.tsx:22` 的 `L.divIcon` 寫法、`theme.assets.jobs`｜UI-01、ERR-04
7. `app/_components/map/map.css`｜`.map-pin`、`.map-pin-face`、`.map-cluster`、`.map-cluster-crown`｜照設計圖 `v1-visual.html:75-79` 做成水滴,色碼改用 token｜新寫,放 `app/_components/map/`,只由 `BrandMap.tsx` 引入｜UI-01、UI-14
8. `app/_components/map/BrandPopupCard.tsx`｜`BrandPopupCard`｜小卡:緞帶寫職業名、品牌名、資金門檻標籤、「總投資」加金額、主要按鈕「查看職業詳情」(按了呼叫 `onOpenBrand(id)`,小卡留著,面板關掉時焦點回到這顆按鈕)｜沿用 `app/_components/list/BrandCards.tsx:24-50` 的卡片內容寫法｜UI-04、UI-05
9. `app/_components/map/MapOverlays.tsx`｜`MapLoading`、`MapFailed`、`MapToListLink`｜載入中:地圖底色加 `loading[0]`;失敗:`mapError.body`、「改看清單」連結、「重新載入」按鈕(`window.location.reload()`);常駐「改看清單」連結在地圖左下｜沿用 `EmptyResult.tsx` 的版型、`Button`、`buttonClass`｜UI-07、UI-08、UI-12、STATE-01
10. 【難】`app/_components/map/BrandMap.tsx`｜`BrandMap`(預設匯出,只在瀏覽器跑)｜`MapContainer` 用 `TAIWAN_BOUNDS` 開場;`TileLayer` 的 `tileload`、`load` 事件餵 `nextMapStatus`;`MarkerClusterGroup`(`iconCreateFunction: clusterIcon`、`showCoverageOnHover: false`);每個品牌每個 `kind: 'hq'` 地點一個 `Marker`(`title` 給品牌名、`icon` 給 `brandPinIcon`);電腦版點了開 `Popup` 放小卡,手機版點了直接 `onOpenBrand`、不開小卡;引入 Leaflet、點合併套件和 `map.css` 三份樣式｜沿用 `app/spike-map/_components/SpikeMapClient.tsx:1-36`｜UI-01～UI-04、UI-09、UI-11、ACT-01
11. 【難】`app/_components/map/MapScreen.tsx`｜`MapScreen`｜照 `ListScreen` 的版型:電腦版左邊 `FilterPanel`、右邊地圖區(高度扣頂欄和頁尾);手機版地圖區高度 = 畫面高度 − 頂欄 − 底部分頁,右上一顆「篩選」按鈕開 `MobileFilterDialog`;地圖區用 `next/dynamic`(`ssr: false`)載 `BrandMap`,外層加 `isolate` 不讓 Leaflet 的圖層蓋過面板;地圖程式還沒載好時顯示載入中(`dynamic` 的 `loading`),載好就拿掉、不等圖磚;圖磚狀態 `mapStatus` 只決定要不要顯示失敗;疊在地圖上的按鈕定位寫在外層 `div`(按鈕樣式自帶 `relative`);篩完 0 個時疊 `EmptyResult`(`onClear={() => onUpdateFilter(() => EMPTY_FILTER)}`);`BrandPanel` 手機傳 `sheetBottomInset="4rem"`(停在底部分頁上方);面板關掉時焦點放到畫面上小卡的「查看職業詳情」按鈕(電腦版換點別的點時,焦點不會回到已關掉的舊小卡)｜沿用 `app/_components/list/ListScreen.tsx:31-118`、`app/spike-map/_components/SpikeMap.tsx:6-9`｜UI-01～UI-13、STATE-01、STATE-02、ERR-01、ERR-02
12. `app/_components/map/MapView.tsx`｜`MapView`｜照 `ListView` 讀網址:`SearchParamsReader` → `useFilterUrl`、`useBrandUrl` → `MapScreen`｜沿用 `app/_components/list/ListView.tsx:14-34`｜ACT-02、ACT-03
13. `app/page.tsx`｜`HomePage`｜換成 `const { brands } = loadBrands(); return <MapView brands={brands} />`;頁面標題維持根版面的「軟體工程師失業轉生地圖」｜沿用 `app/list/page.tsx:8-11`｜UI-01、REG-02
14. `scripts/serve-static.mjs`｜回應｜瀏覽器送 `Accept-Encoding: gzip` 時,`.html`、`.js`、`.css`、`.json`、`.txt`、`.svg` 用 gzip 壓縮回傳(跟 Cloudflare 正式站一樣有壓縮,4G 測試量的才是實際下載量)｜沿用 `serve-static.mjs:69` 的 `createReadStream`,加 `node:zlib` `createGzip`｜UI-10
15. 刪 `app/spike-map/`(3 個檔)｜—｜試做頁由地圖頁取代,照架構文件「正式功能做好後整個資料夾刪掉」｜—｜UI-06
16. `tests/e2e/map.spec.ts`(新)、`tests/e2e/smoke.spec.ts`｜e2e｜地圖頁測試寫在新檔;`smoke.spec.ts` 的 UI-01 改成檢查標題和地圖區,UI-02、UI-03(試做地圖)刪掉,改由 `map.spec.ts` 的 UI-01、UI-11、ERR-03 涵蓋｜沿用 `smoke.spec.ts:3-15` 的 `stubTiles`、`list.spec.ts` 的手機尺寸和寫法｜全部
17. `tests/unit/map-status.test.ts`(新)｜單元測試｜`nextMapStatus` 的狀態 × 事件｜沿用 `tests/unit/list-filters.test.ts` 的寫法｜STATE-03
18. 文件:`app/README.md`、`app/_components/map/README.md`(新)、`app/_components/brand/README.md`、`tests/README.md`、`docs/architecture.md`、`docs/tech-v1.md`｜—｜地圖模組的檔案和接口、`useIsMobile` 新位置、靜態伺服器壓縮、決策紀錄(皇冠門檻、手機直接開面板、4G 測試條件)｜—｜—
19. `app/_components/brand/BrandDetail.tsx`｜`FIELDS_CLASS`(第 80 行)｜外框從內側陰影 `shadow-[inset_0_0_0_2px_var(--cream-300)]` 改成真的邊框 `border-2 border-[var(--cream-300)]`,保留 `overflow-hidden rounded-control`(內側陰影會被左欄 `bg-[var(--cream-50)]` 蓋掉,邊框不會)｜沿用 `BrandDetail.tsx:80`｜UI-15、REG-01
20. `components/ui/BottomSheet.tsx`｜`BottomSheet`｜加 prop `bottomInset?: string`(預設不給,行為不變);有給時 `style={{ bottom: bottomInset }}`｜沿用 `BottomSheet.tsx:41-44`｜UI-09
21. `tests/e2e/tiles.ts`(新)、`tests/e2e/shell.spec.ts`、`tests/e2e/design.spec.ts`｜`stubTiles`｜從 `smoke.spec.ts` 搬到共用檔;shell、design 兩份測試打開 `/` 前先呼叫,不打真的圖磚｜沿用 `smoke.spec.ts:3-15`｜REG-02、REG-03
22. 條件:打包後清單頁預先下載地圖程式(UI-06 失敗),`app/_components/shell/TopNav.tsx`、`BottomTabs.tsx` 的地圖連結加 `prefetch={false}`(使用者 2026-12-11 先同意)｜—｜UI-06
23. `components/ui/PanelBackdrop.tsx`(新)、`components/ui/SidePanel.tsx`、`components/ui/BottomSheet.tsx`、`app/_components/brand/BrandPanel.tsx`｜`PanelBackdrop`、`backdrop` prop｜遮罩 `fixed inset-0 z-30 bg-overlay enter-fade`,點了呼叫 `onClose`;`SidePanel`、`BottomSheet` 加 `backdrop?: boolean`(預設 false,設計範例頁不變),有遮罩時 `aria-modal` 為 true、`useDialogFocus` 的 `trap` 打開;`BottomSheet` 的遮罩底邊跟著 `bottomInset`;`BrandPanel` 兩種面板都傳 `backdrop`｜沿用 `components/ui/SystemDialog.tsx:68` 的遮罩樣式、`useDialogFocus` 的 `trap`｜UI-16、UI-19、list STATE-01、ACT-12、ACT-13
24. `components/ui/usePresence.ts`(新)、`app/styles/effects.css`、`components/ui/SidePanel.tsx`、`components/ui/BottomSheet.tsx`、`components/ui/PanelBackdrop.tsx`｜`usePresence`、`exit-fade`、`exit-right`、`exit-down`｜關閉時 `open` 變 false 先進 closing(留在畫面、`pointer-events-none`、帶 `data-closing`),側邊面板 `panel-out-right`(translateX 100%)、底部面板 `sheet-out-down`(translateY 100%)、遮罩 `fade-out`,`--duration-base`、`--ease-exit`、`forwards`;`onAnimationEnd` 才拿掉,最晚 1 秒(保險);減少動態時換成 `fade-out`;`BrandPanel` 記住最後打開的品牌(`shown`),關閉動畫期間照樣顯示原本的標題和內容｜沿用 `app/styles/effects.css` 的 `enter-*` 寫法｜UI-20、UI-21、UI-22
25. `app/_components/shell/BottomTabs.tsx`、`app/_components/shell/navItems.ts`、`app/_components/list/ListScreen.tsx`、`app/_components/map/MapScreen.tsx`、`app/_components/map/mapConfig.ts`｜底部分頁層級、`BOTTOM_TABS_HEIGHT`｜底部分頁 `z-20` → `z-[45]`(在面板 40、遮罩 30 上面,整頁彈窗 50 下面);`navItems.ts` 新增 `BOTTOM_TABS_HEIGHT = "4rem"`,清單頁和地圖頁的 `BrandPanel` 都傳 `sheetBottomInset={BOTTOM_TABS_HEIGHT}`;拿掉 `mapConfig.ts` 的 `MOBILE_SHEET_BOTTOM_INSET`(使用者 2026-12-11:分頁要在抽屜上面)｜沿用 `BottomTabs.tsx:15`｜UI-09、REG-06(ACT-13)

## 範圍對照

- AC-1 → 作法 6、7、10、11;AC-2 → 11、12;AC-3 → 8、10、12;AC-4 → 10、11、15;AC-5 → 5、9、10;AC-6 → 2、11;AC-7 → 10、14;AC-8 → 4、10。需求 7 常駐「改看清單」→ 作法 9。AC-9(費用表格框線)→ 作法 19。AC-10(面板遮罩)→ 作法 23。AC-11(關閉動畫)→ 作法 24。
- 會不會改到需求以外的行為:會,三處避不開:
  - 首頁 `/` 原本是「轉生準備中」的占位頁,換成地圖(本來就是這張單的目的);`/spike-map/` 拿掉後變 404。
  - `BrandPanel` 多一個 prop,清單頁不傳,行為不變(REG-01 驗)。
  - 本機靜態伺服器多了 gzip,所有 e2e 都經過它;只影響傳輸,內容不變(全套 e2e 驗)。

## 影響範圍

- 工具查到的:專案沒設 `impact.tool`,改用搜尋:
  - `useIsMobile` 只被 `app/_components/brand/BrandPanel.tsx` 引用。
  - `BrandPanel` 只被 `app/_components/list/ListScreen.tsx` 引用。
  - `ThemeCopy`(`theme/types.ts`)被 `theme/default/copy.ts`、`tests/unit/theme.test.ts`(檢查每個文案都有值)用到。
  - `scripts/serve-static.mjs` 被 `playwright.config.ts` 的 `webServer` 和 `npm run serve` 用到。
  - `app/spike-map/` 只被 `tests/e2e/smoke.spec.ts` UI-02、UI-03 和 `app/README.md` 提到。
  - `BrandDetail` 被 `BrandPanel` 用到,清單頁和地圖頁的詳細面板都會變(只有外框);`tests/e2e/list.spec.ts`、`fees.spec.ts` 會量面板內容(REG-01)。
  - 首頁 `/` 被 `tests/e2e/smoke.spec.ts` UI-01(斷言「轉生準備中」,要改)、`tests/e2e/shell.spec.ts`(頂欄、頁尾、底部分頁)、`tests/e2e/design.spec.ts:310`(首頁吃到全域樣式)當成測試頁。
- 人工補的:
  - 潛規則表「手機底部分頁固定在底部」:地圖區高度要扣掉 `h-16` 的分頁,不能被分頁蓋住(UI-09 量)。
  - 潛規則表「用字串拼 class」:地圖點的 class 寫在 `map.css`,顏色用行內 `style` 的 `var(--color-job-<id>)`,變數名從 `theme.assets.jobs[id].colorVar` 拿(逐字寫在主題檔),不拼 class 名。
  - 潛規則表「減少動態」:Leaflet 縮放動畫在這些使用者電腦上會直接跳過,是對的行為。
  - 潛規則表「3100 埠」:跑 e2e 前先 `lsof -i :3100`。
  - Leaflet 的圖層和控制項 z-index 是 400～1000,大於頂欄(10)、底部分頁(20)、底部面板(40);地圖區外層不加 `isolate` 會蓋過面板(UI-09、UI-13 量)。

## 作法選擇

- 選了:手機點地圖上的點直接拉起詳細面板,一打開就是 85% 高(跟清單頁一樣),不先開小卡;電腦版才先開小卡。高度由使用者決定(2026-12-11,看過「85%」和「先拉起四成」兩張截圖)。
- 沒選:手機先拉起四成、按把手才展開——要多按一次才看得到全部內容。
- 沒選:手機也先開小卡再按「查看職業詳情」——手機畫面窄,小卡會蓋住大半地圖,還要多按一次;單上需求 8 和設計圖都寫「點了點從下方拉起面板」。
- 選了:載入失敗用圖磚事件判斷——第一張圖磚載入成功就算 `ready`;畫面上這一輪圖磚全部結束、沒有一張成功才算 `failed`。
- 沒選:用逾時判斷(幾秒沒載完就算失敗)——網路慢的人會被誤判成失敗;單上 AC-5 測的是「擋掉圖磚」。
- 選了:合併點數字 ≥ 10 戴皇冠。
- 沒選:只有「畫面上最大的那一個」戴皇冠——每個合併點的圖示是各自產生的,要比較全部點得在每次縮放後重畫,程式複雜很多,效果只差在兩個大群組並排時都戴皇冠。
- 選了:AC-7 用接近 DevTools「Slow 4G」的條件(下載 1.6 Mbps、延遲 150 毫秒)量,並讓本機靜態伺服器跟正式站一樣有 gzip 壓縮。
- 沒選:用「Fast 4G」條件、不壓縮——條件太寬,量不出差的網路;不壓縮則下載量是正式站的三倍多(目前打包約 760 KB,壓縮後約 230 KB),量到的不是實際情況。

## 工程待問

沒有。

## 階段紀錄

- S1 開工:從 `dev` 切到 `feat/T-008-map`(主資料夾,不開 worktree);依賴 T-007 已完成;檔位陪跑(單沒填,大改動預設)。
- 檔位改放手(使用者 S1 後說「可以放手跑」)。
- S2 釐清:大改動;單上的規格都有值,沒有待問;作法走自動(放手、其他做法明顯較差),選擇寫在「作法選擇」。
- S3 確認:使用者確認 plan,照審查全改,`status: approved`。
- S4 實作:主對話(好模型)自己做,沒派便宜模型:地圖元件、畫面、測試彼此相依,拆開派工要多次交接;停下來問 0 次、自己決定 0 次、升級 0 次。實作中查到兩個問題已修:座標陣列每次換新會讓開著的小卡被關掉(改成固定同一份,`positionOf`);載入中文字重複兩份(拿掉 `dynamic` 的 loading)。作法 22 不用做(UI-06 通過,清單頁沒有預先下載地圖程式)。
- S5 快速檢查:`npm run check` 全過(單元 527 條);e2e 地圖頁、首頁、外框、設計頁、清單頁、費用全過;外框 ACT-05 改在關於頁走 Tab(原因見修改檔案)。
- S5 完整驗證查到兩個問題,已修:①「改看清單」和手機「篩選」按鈕被擠到地圖下面(按鈕樣式自帶 `relative` 蓋掉 `absolute`,潛規則表 T-004 那列),改成外層定位,UI-12 補位置判斷、新增 UI-18;② 用真的網路時「載入中」要等圖磚才消失,點被蓋住,改成地圖程式載好就拿掉,STATE-01 改寫。兩條都在修正前的版本上跑到失敗。
- S6 審查:三份改動審查沒有 🔴;🟡 和要決定的事列給使用者(放手,先不改程式)。
- S5 完整驗證:34 條全勾(當時打包版 e2e 89 passed,之後加功能最後一次 95 passed;單元 527 passed、正式資料 113 個點);驗收把關第 1 次全部達成。
- 加功能(使用者 2026-12-11):詳細面板外加遮罩、點遮罩關閉,清單頁和地圖頁、電腦和手機都加;單補需求 10、AC-10,設計規範遮罩規則改成也用在詳細面板(作法 23)。清單頁「面板開著直接點另一列／改篩選」的舊行為改掉,list.spec 兩條改寫。
- 加功能(使用者 2026-12-11):面板關閉時遮罩淡出、電腦往右滑出、手機往下滑出;單補 AC-11,設計規範的關閉動畫規則改掉(作法 24)。
- 改(使用者 2026-12-11):手機底部分頁要在抽屜上面——分頁層級拉到 45,清單頁手機面板也停在分頁上方(作法 25);單的需求 10 跟著改。
- 第 3 次驗收把關 AC-11 ⚠️ 三點已修:關閉時面板內容先變空白(`BrandPanel` 保留最後的品牌);測試證明不了「動畫跑完才拿掉」(保險 400 → 1000 毫秒、動畫放慢 800 毫秒並量中途);減少動態只驗電腦、量的是另插的元素(改成電腦、手機各量真正關閉中的面板,含關閉按鈕)。新增 UI-23。
- S7 送出:commit `5c3d030`、`41b8367`,PR #10 到 dev。
- S8 回饋:任務紀錄和審查結算已記;潛規則表寫回 3 條(地圖點座標陣列、Leaflet 層級、電腦版頁面高度兩份),使用者同意 2026-12-12。
- S3 補充:使用者決定把詳細面板費用表格的框線問題併進這張(單補需求 9、AC-9,作法 19)。
- S3 plan:新增地圖模組 7 個檔、改 `BrandPanel` 和主題文案、首頁換地圖、刪試做頁;測試分介面、狀態、行為、異常與邊界、迴歸五類。

## 修改檔案

正式改動:

- [搬移] `app/_components/brand/useIsMobile.ts` → `app/_components/useIsMobile.ts` — 地圖模組也要用
- [修改] `app/_components/brand/BrandPanel.tsx` — 引用新位置;`sheetBottomInset`、遮罩;關閉動畫期間保留最後的品牌內容
- [修改] `theme/types.ts`、`theme/default/copy.ts` — 新增 `map` 文案
- [新增] `app/_components/map/mapConfig.ts` — 底圖網址、標示、台灣範圍、皇冠門檻
- [新增] `app/_components/map/mapStatus.ts` — 地圖載入狀態
- [新增] `app/_components/map/mapIcons.ts` — 地圖點和合併點圖示
- [新增] `app/_components/map/map.css` — 地圖點樣式
- [新增] `app/_components/map/BrandPopupCard.tsx` — 小卡
- [新增] `app/_components/map/MapOverlays.tsx` — 載入中、失敗、改看清單
- [新增] `app/_components/map/BrandMap.tsx` — Leaflet 地圖
- [新增] `app/_components/map/MapScreen.tsx` — 地圖頁畫面
- [新增] `app/_components/map/MapView.tsx` — 讀網址、接篩選和面板
- [修改] `app/page.tsx` — 首頁換成地圖
- [修改] `components/ui/BottomSheet.tsx` — 加 `bottomInset`、`backdrop`
- [修改] `components/ui/SidePanel.tsx` — 加 `backdrop`
- [新增] `components/ui/PanelBackdrop.tsx` — 面板遮罩
- [修改] `app/_components/shell/BottomTabs.tsx`、`app/_components/shell/navItems.ts`、`app/_components/list/ListScreen.tsx` — 底部分頁拉到面板上面一層;清單頁手機面板也停在分頁上方
- [新增] `components/ui/usePresence.ts` — 關閉時先跑完退場動畫才拿掉
- [修改] `app/styles/effects.css` — 退場動畫 `exit-fade`、`exit-right`、`exit-down`
- [條件:UI-06 失敗才改] `app/_components/shell/TopNav.tsx`、`app/_components/shell/BottomTabs.tsx` — 地圖連結關掉預先載入(作法 22)
- [修改] `app/_components/brand/BrandDetail.tsx` — 費用、職業情報表格外框改成真的邊框(AC-9)
- [修改] `scripts/serve-static.mjs` — gzip 壓縮
- [刪除] `app/spike-map/page.tsx`、`app/spike-map/_components/SpikeMap.tsx`、`app/spike-map/_components/SpikeMapClient.tsx` — 試做頁

測試、文件、展示:

- [新增] `tests/e2e/map.spec.ts` — 地圖頁 e2e
- [新增] `tests/unit/map-status.test.ts` — 載入狀態
- [新增] `tests/e2e/tiles.ts` — 共用的圖磚攔截
- [修改] `tests/e2e/shell.spec.ts`、`tests/e2e/design.spec.ts` — 打開 `/` 前攔截圖磚;`shell.spec.ts` ACT-05 第一段改在 `/about/` 走 Tab(首頁變地圖頁後篩選和地圖點讓 Tab 超過 30 次上限才到頁尾;測的是頂欄和頁尾,換頁不改測試目的)
- [修改] `tests/e2e/list.spec.ts` — STATE-01、ACT-12 改測遮罩新行為(面板開著時點後面會點到遮罩、面板關閉),新增 ACT-13 手機遮罩
- [修改] `docs/design.md` — 遮罩也用在品牌詳細面板後面;側邊、底部面板關閉改成往打開方向滑出、遮罩淡出
- [修改] `components/README.md`
- [修改] `docs/pitfalls.md` — 底部分頁那列補地圖區高度和 `sheetBottomInset`
- [修改] `tests/e2e/smoke.spec.ts` — 首頁改檢查地圖;拿掉試做地圖的兩條
- [新增] `app/_components/map/README.md`
- [修改] `app/README.md`、`app/_components/brand/README.md`、`tests/README.md`、`docs/architecture.md`、`docs/tech-v1.md`

## 測試項目

共同前置(e2e):用 `npm run test:e2e`(打包時 `BRANDS_FILE=data/fixtures/brands.sample.json`,20 個品牌);圖磚網址 `https://tile.openstreetmap.org/**` 一律攔截,回 1x1 透明 PNG(`smoke.spec.ts` 的 `stubTiles`),除非該條另外寫;電腦尺寸 1280×800,手機尺寸用 `tests/e2e/a11y.ts` 的 `MOBILE`(375×812)。「點的總數」= 畫面上 `.map-pin` 的數量 + 每個 `.map-cluster` 上的數字加總。

### 介面(UI)

- [x] **UI-01** 打開首頁看得到全部品牌,密集處合併成數字(AC-1)— 自動 — ✅ 合併點 ≥ 1、點的總數 20(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗,等不到地圖)
  - 前置:共同前置,打開 `/`
  - 預期:至少 1 個合併點;點的總數 = 20
  - 判斷:`.map-cluster` 數量 ≥ 1;點的總數嚴格等於 20
  - 佐證:測試輸出、截圖
- [x] **UI-02** 放大後分開,座標相同的也分得開(AC-1)— 自動 — ✅ 一開始 1 個合併點「3」,點到攤開後 3 個點位置都不同(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/?industry=drink,coffee`(pearl-lab、pourover-bard 座標完全相同,teatime-pearl 在附近;3 個)
  - 步驟:1. 一開始是 1 個數字為 3 的合併點 2. 反覆點畫面上的合併點(最多 20 次,每次等動畫結束)直到 `.map-pin` 數量 3(座標相同的兩個在最大縮放時攤開,合併點變半透明留著)
  - 預期:最後 3 個 `.map-pin` 都在畫面上,位置都不一樣
  - 判斷:開始時 `.map-cluster` 文字等於 `3`;結束時 `.map-pin` 數量 3,三個外框的左上角兩兩不相等
  - 佐證:測試輸出
- [x] **UI-03** 篩選咖啡後只剩咖啡品牌(AC-2)— 自動 — ✅ 按手沖吟遊詩人後點的總數 1、title 是 pourover-bard 的品牌名、網址 industry=coffee(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/`
  - 步驟:1. 左側篩選按 `theme.assets.jobs.coffee.label`(手沖吟遊詩人)
  - 預期:點的總數 1;那個點外層 `.leaflet-marker-icon` 的 `title` 是範例資料 pourover-bard 的品牌名;網址有 `industry=coffee`
  - 判斷:嚴格相等
  - 佐證:測試輸出
- [x] **UI-04** 點一個點跳小卡,按「查看職業詳情」打開面板(AC-3)— 自動 — ✅ 小卡有品牌名、職業、門檻、總投資金額;按鈕打開面板、網址 brand=fried-knights(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/?industry=fried`(只有 fried-knights)
  - 步驟:1. 點 `.map-pin` 2. 看小卡 3. 按「查看職業詳情」
  - 預期:小卡有品牌名、職業名、資金門檻名稱、「總投資」和金額;按了右側面板打開,標題是品牌名;網址 `brand=fried-knights`
  - 判斷:小卡文字包含 fried-knights 的 `name`、`theme.assets.jobs.fried.label`、`theme.assets.tiers[moneyTierOf(brand)].label`、`formatMoney(brand.fees.totalInvestment)`(從 `lib/brands` 算,不寫死);`role=dialog` 可見且標題相等;`new URL(page.url()).searchParams.get("brand")` 等於 `fried-knights`
  - 佐證:測試輸出、截圖
- [x] **UI-05** Esc 關面板後焦點回到小卡按鈕(AC-3,技術設計可存取性)— 自動 — ✅ Esc 後面板關閉、網址沒有 brand、焦點在「查看職業詳情」(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:接 UI-04 打開面板後
  - 步驟:1. 按 Esc
  - 預期:面板關掉、網址沒有 `brand`、焦點在「查看職業詳情」按鈕
  - 判斷:`role=dialog` 數量 0;`searchParams.has("brand")` 為 false;`document.activeElement` 的文字等於 `theme.copy.map.viewDetail`
  - 佐證:測試輸出
- [x] **UI-06** 清單頁不下載地圖程式和圖磚(AC-4)— 自動 — ✅ 清單頁 0 個圖磚請求、0 個 JS／CSS 含 leaflet-container;地圖頁對照組 ≥ 1(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗:對照組 0,證明檢查抓得到)
  - 前置:新的瀏覽器分頁,不攔截圖磚,記錄所有請求和回應
  - 步驟:1. 直接打開 `/list/`,等網路靜止 2. 對照組:另一個新分頁打開 `/`,等網路靜止
  - 預期:清單頁沒有任何請求打到 `tile.openstreetmap.org`;清單頁所有 JS、CSS 回應內容都不含字串 `leaflet-container`;對照組地圖頁至少一個 JS 或 CSS 回應含 `leaflet-container`
  - 判斷:清單頁符合條件的數量等於 0;對照組 ≥ 1(證明檢查抓得到)
  - 佐證:測試輸出
- [x] **UI-07** 圖磚被擋時顯示錯誤和「改看清單」(AC-5)— 自動 — ✅ 擋圖磚後出現錯誤文字、重新載入,按改看清單到 /list/?industry=coffee(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:圖磚網址改成 `route.abort()`;打開 `/?industry=coffee`
  - 步驟:1. 等錯誤出現 2. 按「改看清單」
  - 預期:看到 `theme.copy.mapError.body` 全文、「改看清單」連結、「重新載入」按鈕;按了到清單頁且篩選還在
  - 判斷:文字可見;按完 `page.url()` 的路徑等於 `/list/`、`industry` 等於 `coffee`
  - 佐證:測試輸出、截圖
- [x] **UI-08** 失敗時按「重新載入」會重新整理(AC-5)— 自動 — ✅ 按重新載入觸發 load 事件(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:同 UI-07
  - 步驟:1. 按「重新載入」
  - 預期:頁面重新載入
  - 判斷:按下後等到 `load` 事件(`page.waitForEvent("load")`)
  - 佐證:測試輸出
- [x] **UI-09** 手機:地圖佔滿、點了從下方拉起面板、底部分頁還在(AC-6)— 自動 — ✅ 地圖區上下緣貼頂欄和分頁(≤1px);點了沒有小卡、面板 data-snap=full、底邊貼分頁上緣、分頁中心點在 nav 裡(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:手機尺寸,打開 `/?industry=fried`
  - 步驟:1. 量地圖區 2. 點 `.map-pin`
  - 預期:地圖區上緣貼頂欄、下緣貼底部分頁;點了不開小卡,底部面板打開在 85% 高、底邊在底部分頁上方;底部分頁可見
  - 判斷:地圖區 `top` 等於頂欄 `bottom`、地圖區 `bottom` 等於底部分頁 `top`(各容許 1px);`.leaflet-popup` 數量 0;`role=dialog` 的 `data-snap` 等於 `full`;網址 `brand=fried-knights`;底部分頁 `nav` 可見,在分頁中心點用 `document.elementFromPoint` 取到的元素在 `nav` 裡;面板 `bottom` 等於分頁 `top`(容許 1px);且面板外的地圖控制項沒有蓋在面板上(在面板中心點 `document.elementFromPoint` 取到的元素在面板裡)
  - 佐證:測試輸出、截圖
- [x] **UI-10** 4G 網速 4 秒內看到點(AC-7)— 自動 — ✅ Slow 4G 條件 1967 毫秒看到點且載入中已拿掉(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:手機尺寸;用 Chromium 開發者工具協定模擬網速:下載 1.6 Mbps(200,000 bytes/s)、上傳 750 Kbps(93,750 bytes/s)、延遲 150 毫秒;快取關掉
  - 步驟:1. 記下時間 2. 打開 `/` 3. 等第一個 `.map-pin` 或 `.map-cluster` 可見,而且 `[data-map-loading]` 數量 0(載入中那層蓋住點時不算看到)
  - 預期:4 秒內
  - 判斷:經過毫秒數 ≤ 4000
  - 佐證:測試輸出(印出實際毫秒數)
- [x] **UI-11** 右下角有 OpenStreetMap 標示(AC-8)— 自動 — ✅ 標示含「© OpenStreetMap 貢獻者」,右下角對齊地圖區 ≤1px,連到 openstreetmap.org/copyright(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/`
  - 預期:`.leaflet-control-attribution` 文字包含 `© OpenStreetMap 貢獻者`,在地圖區右下角
  - 判斷:標示外框的 `right`、`bottom` 跟地圖區外框的 `right`、`bottom` 各差 ≤ 1px;標示裡的連結 `href` 等於 `https://www.openstreetmap.org/copyright`
  - 佐證:測試輸出
- [x] **UI-12** 常駐「改看清單」連結帶著篩選(需求 7)— 自動 — ✅ 連結 href=/list/?industry=coffee,整顆在地圖左下 ≤16px、沒被蓋住(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:修正前的版本按鈕被擠到地圖下面,Expected ≤ 694 Received 710)
  - 前置:打開 `/?industry=coffee`
  - 預期:地圖正常時也看得到「改看清單」連結,連到清單頁並帶相同篩選
  - 判斷:連結可見;`href` 等於 `/list/?industry=coffee`;整顆在地圖區裡,離左邊、下邊各 ≤ 16px,中心點用 `document.elementFromPoint` 取到的是它自己
  - 佐證:測試輸出
- [x] **UI-13** 電腦版左側篩選、右邊地圖(需求 1)— 自動 — ✅ 篩選寬 288、地圖在右邊、下緣 ≤ 800(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/`
  - 預期:左側篩選面板寬 288px,地圖在它右邊,地圖區下緣不超過畫面
  - 判斷:篩選 `aside` 寬度等於 288;地圖區 `left` ≥ 篩選 `right`;地圖區 `bottom` ≤ 800
  - 佐證:測試輸出
- [x] **UI-14** 跟設計圖並排截圖(上游:設計規範)— 手動 — ✅ 設計圖地圖頁、實際總覽、實際小卡三張並排:左側篩選、右側地圖、紅色合併點戴皇冠、粉框小卡加緞帶、左下改看清單、右下標示排版一致;手機:地圖佔滿、右上篩選、左下改看清單、面板停在分頁上方(佐證:截圖 ui14-compare.png、ui14-mobile-compare.png;來源:正式資料打包版、真的圖磚)。差異:設計圖篩選欄的「＋4」收合和進度條是清單頁那張單的篩選元件,不在這張範圍
  - 前置:`npm run dev` 用範例資料;打開 `/` 和 `design/mockups/v1-visual.html` 地圖頁
  - 預期:水滴點、紅色合併點、皇冠、粉框小卡、緞帶、左下改看清單、右下標示的排版一致
  - 判斷:兩張並排截圖目視比對,排版一致(細部陰影、色差不逐一對)
  - 佐證:截圖

- [x] **UI-15** 詳細面板表格框線完整(AC-9)— 自動 — ✅ 清單頁和地圖頁、電腦和手機,兩個表格四邊 2px、顏色等於 --cream-300、overflow hidden、左欄在框線內 ≥2px(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗:框線寬度 0px)
  - 前置:電腦和手機尺寸各一次;清單頁 `/list/?brand=pearl-lab`、地圖頁 `/?brand=pearl-lab`
  - 預期:「轉生費用」「職業情報」兩個 `dl` 四邊都有 2px 框線,左欄 `dt` 的底色在框線裡面
  - 判斷:每個 `dl` 的計算樣式 `border-top-width`、`border-left-width`、`border-bottom-width` 都等於 `2px`、`border-left-color` 等於 `--cream-300` 的顏色;第一個 `dt` 的外框 `left` 減 `dl` 外框 `left` ≥ 2、`top` 差 ≥ 2;`dl` 的 `overflow` 等於 `hidden`
  - 佐證:測試輸出、改前改後截圖

- [x] **UI-16** 電腦面板外有遮罩,點遮罩關閉、焦點回到小卡按鈕(AC-10)— 自動 — ✅ 遮罩可見、底色等於 `--background-color-overlay`;點遮罩後面板和遮罩消失、網址沒有 brand、焦點在「查看職業詳情」(佐證:`tests/e2e/map.spec.ts` 通過;先失敗:暫存資料夾關掉遮罩跑,找不到 `[data-panel-backdrop]`)
  - 前置:電腦尺寸,打開 `/?industry=fried`,點點、按「查看職業詳情」
  - 步驟:1. 量遮罩 2. 點地圖左側(200, 400)
  - 判斷:`[data-panel-backdrop]` 可見、`background-color` 等於 token 換算的顏色;點完 `role=dialog`、遮罩數量 0,`searchParams.has("brand")` false,焦點文字等於 `map.viewDetail`
- [x] **UI-19** 手機面板外有遮罩、不蓋住底部分頁,點遮罩關閉(AC-10、AC-6)— 自動 — ✅ 遮罩可見、底邊貼分頁上緣 ≤1px;點最上面那條遮罩後面板關閉、網址沒有 brand(佐證:同上;先失敗:同上)
  - 前置:手機尺寸,打開 `/?industry=fried`,點點
  - 判斷:遮罩底邊等於分頁 `top`(≤1px);點 (187, 30) 後 `role=dialog` 數量 0、`searchParams.has("brand")` false
- [x] **REG-06** 清單頁面板遮罩(AC-10)— 自動 — ✅ list.spec STATE-01(電腦開著面板點篩選位置 → 點到遮罩、面板關閉、篩選不變、焦點回到 pearl-lab)、ACT-12(點另一列位置 → 面板關閉、焦點回原本那列;再點才換品牌)、ACT-13(手機點遮罩關閉;面板底邊貼分頁上緣、分頁層級比面板高)全過(佐證:同上;先失敗:同上,三條都失敗)
- [x] **UI-17** 手機分享網址打開面板也停在分頁上方(AC-6)— 自動 — ✅ 手機 /?brand=fried-knights 面板 data-snap=full、底邊貼分頁上緣(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:手機尺寸,打開 `/?brand=fried-knights`
  - 判斷:`role=dialog` 的 `data-snap` 等於 `full`;面板 `bottom` 等於底部分頁 `top`(容許 1px)
  - 佐證:測試輸出

- [x] **UI-20** 電腦點遮罩關閉:遮罩淡出、面板往右滑出,內容跟著滑出,動畫跑完才拿掉(AC-11)— 自動 — ✅ 面板 `panel-out-right`、遮罩 `fade-out`;跑到 400 毫秒時面板還在、標題仍是品牌名、表格還在;800 毫秒後拿掉(佐證:`tests/e2e/map.spec.ts` 通過;先失敗:保險 400 毫秒的版本跑到一半就被拿掉,Expected 1 Received 0;保險改長但沒保留內容的版本標題是空的,Expected "炸雞騎士團")
  - 前置:電腦尺寸,`/?brand=fried-knights`,等進場動畫跑完,動畫放慢成 800 毫秒(短於 1 秒保險)
  - 判斷:`[role=dialog][data-closing]` 數量 1、動畫名稱含 `panel-out-right`,遮罩含 `fade-out`;等 400 毫秒後關閉中的面板仍是 1 個、`[data-dialog-title]` 等於品牌名、第一個 `[data-field]` 可見;1.6 秒內 `role=dialog`、遮罩數量 0
- [x] **UI-21** 電腦開了減少動態:按關閉按鈕,關閉中的面板只淡出(AC-11)— 自動 — ✅ 關閉中的面板動畫名稱 `fade-out`,內容保留到拿掉(佐證:同上;先失敗:同上)
  - 前置:`emulateMedia({ reducedMotion: "reduce" })`,電腦尺寸,動畫放慢成 800 毫秒
  - 判斷:同 UI-20,面板動畫名稱等於 `fade-out`
- [x] **UI-22** 手機點遮罩關閉:遮罩淡出、面板往下滑出,內容跟著滑出(AC-11)— 自動 — ✅ 面板 `sheet-out-down`、遮罩 `fade-out`,內容保留到拿掉(佐證:同上;先失敗:同上)
  - 前置:手機尺寸,點 (187, 30)
  - 判斷:同 UI-20,動畫名稱 `sheet-out-down`
- [x] **UI-23** 手機開了減少動態:按 Esc,關閉中的面板只淡出(AC-11)— 自動 — ✅ 關閉中的底部面板動畫名稱 `fade-out`(佐證:同上;先失敗:同上)
  - 前置:減少動態、手機尺寸、動畫放慢成 800 毫秒
  - 判斷:同 UI-21

### 狀態(STATE)

- [x] **STATE-01** 載入中先顯示底色和文字,地圖程式載好就拿掉、不等圖磚(單:畫面狀態、AC-7)— 自動 — ✅ 打包出來的 / 含載入中文字;圖磚延遲 10 秒時點出現、載入中已拿掉、已載入圖磚 0(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:修正前的版本載入中等圖磚,Expected 0 Received 1)
  - 前置:圖磚請求先等 10 秒再回透明 PNG
  - 預期:打包出來的 `/` 就有載入中文字;點出現時載入中已經拿掉,圖磚還沒載到
  - 判斷:`/` 的 HTML 含 `data-map-loading` 和 `theme.copy.loading[0]`;第一個點出現後 `[data-map-loading]` 數量 0、`.leaflet-tile-loaded` 數量 0
  - 佐證:測試輸出
- [x] **STATE-02** 篩選後沒有點時疊空結果文字(單:畫面狀態)— 自動 — ✅ q=不存在的品牌時空結果文字出現、0 個點;清除後回到 20(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/?q=不存在的品牌zzz`
  - 步驟:1. 看空結果 2. 按「清除篩選」
  - 預期:看到 `theme.copy.empty.body`、沒有任何點;按了點的總數回到 20
  - 判斷:`.map-pin` 和 `.map-cluster` 數量都是 0;按完點的總數等於 20
  - 佐證:測試輸出
- [x] **STATE-03** 載入狀態 × 事件(技術設計:網站,地圖)— 自動(單元) — ✅ 五組狀態 × 事件都相等(佐證:`npm run check` 單元 527 passed;先失敗:暫存資料夾放「狀態不會變」的空殼,3 組失敗)
  - 前置:`nextMapStatus`
  - 資料:`loading` + `tileload` → `ready`;`loading` + `settled(0 張成功)` → `failed`;`loading` + `settled(有成功)` → `ready`;`ready` + `settled(0 張成功)` → `ready`;`failed` + `tileload` → `failed`
  - 判斷:每組嚴格相等
  - 佐證:測試輸出

### 行為(ACT)

- [x] **ACT-01** 鍵盤可以打開小卡(技術設計:可存取性)— 自動 — ✅ 點聚焦後按 Enter,小卡出現並含品牌名(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/?industry=fried`
  - 步驟:1. 用 `.map-pin` 的外層 `role=button` 元素 `focus()` 2. 按 Enter
  - 預期:小卡出現
  - 判斷:`.leaflet-popup` 可見,含品牌名
  - 佐證:測試輸出
- [x] **ACT-02** 分享網址直接打開面板(技術設計:網址)— 自動 — ✅ /?brand=fried-knights 直接打開面板、標題相等(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/?brand=fried-knights`
  - 預期:面板打開,標題是 fried-knights 的品牌名
  - 判斷:`role=dialog` 可見,標題相等
  - 佐證:測試輸出
- [x] **ACT-03** 按上一頁先關面板(沿用 `useBrandUrl`)— 自動 — ✅ 按上一頁面板關閉、仍在 /(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:接 UI-04 打開面板後
  - 步驟:1. `page.goBack()`
  - 預期:面板關掉,仍在地圖頁
  - 判斷:`role=dialog` 數量 0;路徑等於 `/`
  - 佐證:測試輸出

### 異常與邊界(ERR)

- [x] **ERR-01** `?brand=` 指到不存在的品牌(規格:錯誤)— 自動 — ✅ /?brand=nope 沒開面板、點的總數 20(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 資料:`/?brand=nope`
  - 預期:不開面板,點的總數 20
  - 判斷:`role=dialog` 數量 0;點的總數等於 20
  - 佐證:測試輸出
- [x] **ERR-02** 網址參數亂填(規格:錯誤)— 自動 — ✅ 亂填參數時點的總數 20(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 資料:`/?industry=xxx&tier=yyy`
  - 預期:當成沒篩選
  - 判斷:點的總數等於 20
  - 佐證:測試輸出
- [x] **ERR-03** 打開地圖頁主控台沒有錯誤(工程:完成條件)— 自動 — ✅ 主控台 error 0 筆(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:打開 `/`,等第一個點出現後再等網路靜止
  - 判斷:`console` 的 `error` 筆數等於 0
  - 佐證:測試輸出
- [x] **ERR-04** 職業圖示載不到時點還在、不出現破圖(設計規範:圖示載不到)— 自動 — ✅ 擋職業圖示後點的總數 20、地圖點裡沒有 img(佐證:`npm run test:e2e` 打包版全過(最後一次 95 passed);來源:範例資料、圖磚網路攔截;先失敗:改動前的程式(dev 匯出到暫存資料夾)跑 map.spec 26 條全失敗)
  - 前置:`/theme/default/jobs/**` 請求 `route.abort()`;打開 `/`
  - 預期:點的總數 20;地圖點裡沒有 `img` 元素
  - 判斷:嚴格相等;`.map-pin img` 數量 0
  - 佐證:測試輸出
- [x] **ERR-05** 資料量 200 個點以內(規格:資料量)— 手動 — ✅ 正式資料 113 個品牌,點的總數 113,主控台 error 0 筆(佐證:暫存資料夾的 Playwright 設定用正式資料打包、開在 3101;來源:正式資料、圖磚攔截)
  - 前置:正式資料 `data/brands.json`(目前品牌數照檔案)用 `npm run build` 打包後 `npm run serve`
  - 預期:打開 `/` 主控台沒錯,點的總數等於資料檔品牌數
  - 判斷:嚴格相等
  - 佐證:截圖、主控台

### 迴歸(REG)

- [x] **REG-01** 清單頁行為不變(影響:`BrandPanel`、`useIsMobile` 搬家)— 自動:`tests/e2e/list.spec.ts`、`tests/e2e/list-scroll.spec.ts`、`tests/e2e/fees.spec.ts` 全過 — ✅ list.spec、list-scroll.spec、fees.spec 全過(佐證:`npm run test:e2e` 全過(最後一次 95 passed))
- [x] **REG-02** 版面外框在首頁照常(影響:首頁換成地圖)— 自動:`tests/e2e/shell.spec.ts` 全過 — ✅ shell.spec 全過;ACT-05 第一段改在 /about/ 走 Tab(佐證:同上)
- [x] **REG-03** 首頁吃到全域樣式(影響:首頁換成地圖)— 自動:`tests/e2e/design.spec.ts` 全過 — ✅ design.spec 全過(佐證:同上)
- [x] **REG-04** 主題文案都有值(影響:`ThemeCopy` 加 `map`)— 自動:`tests/unit/theme.test.ts` 全過 — ✅ theme.test 全過(佐證:`npm run check` 單元 527 passed)
- [x] **REG-05** 靜態伺服器壓縮後內容不變(影響:`serve-static.mjs`)— 手動:`curl -s --compressed localhost:3100/` 和 `curl -s -H 'Accept-Encoding: identity' localhost:3100/` 內容相同(`cmp` 結束碼 0),且帶 gzip 時回應標頭有 `Content-Encoding: gzip`;不存在的路徑照樣回 404 頁 — ✅ /、/list/ 帶 gzip 時回 Content-Encoding: gzip,解開後跟不壓縮的內容相同;/nope/ 兩種都回 404 且不壓縮(佐證:Playwright request 比對;來源:正式資料打包版)

### 防呆對照

- 資料量 200 個點以內:點合併 → UI-01、ERR-05
- 預設視野全台灣:`TAIWAN_BOUNDS` 開場 → UI-01、UI-02
- 狀態 `loading → ready / failed`:`nextMapStatus` → STATE-01、STATE-03、UI-07
- 錯誤(AC-5):→ UI-07、UI-08
- 權限:不適用(所有人都能看)
- 顯示 768px 以下手機版:→ UI-09
- 體驗 AC-7、不要求定位權限:→ UI-10;沒有呼叫定位 API(慣例審查核)
- 安全:品牌名不寫進圖示的 HTML 字串(用 `Marker` 的 `title`,由 Leaflet 設成屬性)→ 慣例審查核

## 測試結果

結果直接勾在上方測試項目。驗證版本:tree:47bb63bb4081d769dafbe33a0da6f121dd6d280c(第 3 次把關退回修正後重跑:單元 527、打包版 e2e 95 全過)。

## 驗收把關

派 `acceptance-reviewer`(大改動;過程中有 🔴,且把關後單補過需求 10、AC-10、AC-11)。把關版本:tree:47bb63bb4081d769dafbe33a0da6f121dd6d280c;第 4 次把關。前幾次:第 1 次(tree:fedb67c)AC-1～9 達成;第 2 次(tree:f3257d8)AC-1～10 達成;第 3 次(tree:693bec3)AC-11 ⚠️ 三點(關閉時內容先變空白、證明不了動畫跑完才拿掉、減少動態只驗一半),已修。

結論:全部達成。第 3 次把關對 AC-11 提的三點都已修好,而且有測試證明。

| 驗收條件 | 第一段(只看單和改動) | 結果 | 對應測試 | 改在哪 | 說明 |
|---|---|---|---|---|---|
| AC-1 | 不適用 | ✅ 達成 | UI-01、UI-02 | `app/_components/map/BrandMap.tsx`、`app/_components/map/mapIcons.ts`、`app/_components/map/MapScreen.tsx`、`app/page.tsx` | 範例資料:至少一個合併點、點的總數 20;攤開後 3 個點位置都不同 |
| AC-2 | 不適用 | ✅ 達成 | UI-03 | `app/_components/map/MapScreen.tsx` | 按咖啡後只剩 1 個點(pourover-bard),網址帶 `industry=coffee` |
| AC-3 | 不適用 | ✅ 達成 | UI-04、UI-05 | `app/_components/map/BrandPopupCard.tsx`、`app/_components/map/BrandMap.tsx` | 小卡四個欄位都比對過;按「查看職業詳情」後面板打開,網址 `brand=fried-knights` |
| AC-4 | 不適用 | ✅ 達成 | UI-06 | `app/_components/map/MapScreen.tsx` | 清單頁沒有圖磚請求,也沒有載入 Leaflet;地圖頁當對照組抓得到,證明檢查有效 |
| AC-5 | 不適用 | ✅ 達成 | UI-07、UI-08 | `app/_components/map/MapOverlays.tsx`、`app/_components/map/mapStatus.ts` | 擋掉圖磚後出現錯誤文字、「改看清單」和「重新載入」 |
| AC-6 | 不適用 | ✅ 達成 | UI-09、UI-17、UI-19 | `app/_components/map/MapScreen.tsx`、`components/ui/BottomSheet.tsx` | 地圖上下緣貼齊頂欄和分頁;面板底邊停在分頁上方 |
| AC-7 | 不適用 | ✅ 達成 | UI-10、STATE-01 | `scripts/serve-static.mjs`、`app/_components/map/MapScreen.tsx` | 模擬慢速 4G,1967 毫秒看到點 |
| AC-8 | 不適用 | ✅ 達成 | UI-11 | `app/_components/map/mapConfig.ts` | 有「© OpenStreetMap 貢獻者」,貼齊地圖右下角,連到版權頁 |
| AC-9 | 不適用 | ✅ 達成 | UI-15 | `app/_components/brand/BrandDetail.tsx:80` | 清單頁和地圖頁、電腦和手機都量過:四邊框線 2px、左欄在框線裡 |
| AC-10 | 不適用 | ✅ 達成 | UI-16、UI-19、REG-06 | `components/ui/PanelBackdrop.tsx`、`components/ui/SidePanel.tsx`、`components/ui/BottomSheet.tsx`、`app/_components/brand/BrandPanel.tsx` | 四種情況都測了:清單頁、地圖頁,各分電腦、手機。點遮罩後面板關閉,網址沒有 `brand` |
| AC-11 | 不適用 | ✅ 達成 | UI-20、UI-21、UI-22、UI-23 | `components/ui/usePresence.ts`、`app/styles/effects.css:128-156`、`components/ui/SidePanel.tsx`、`components/ui/BottomSheet.tsx`、`components/ui/PanelBackdrop.tsx`、`app/_components/brand/BrandPanel.tsx:30-34` | 第 3 次提的三點都對上了:內容保留到滑出完、跑到 400 毫秒面板還在(保險 1 秒、動畫放慢 800 毫秒)、減少動態電腦和手機都量真正關閉中的面板;三種關法(點遮罩、關閉按鈕、Esc)都測到。小提醒:四條都在地圖頁跑,清單頁用同一個 `BrandPanel`,沒有另外量 |

- 多做的:大改動不在這裡查。
- 超出範圍(plan 沒列的檔):沒有(用腳本比對 origin/dev)。
- 寫死(只有小改動):大改動不在這裡查。
- 影響範圍少列:大改動不在這裡查。
- 兩段判定不一樣(只有小改動):不適用。

## 審查結果

- plan 審查:修正後可做;🔴 5 項、🟡 5 項全部照建議改(使用者 2026-12-11 確認;三個決定都選 ①;手機面板改成打開就 85%,第一項不存在)。
- 改動審查:三份都沒有 🔴;🟡 三項(框線色改語意 token、清單網址用共用函式組、「改看清單」文案兩份)和四項要使用者決定,放手檔位先不改程式,列給使用者。完整紀錄在 plan/T-008-review.md。
- 完整紀錄:plan/T-008-review.md

## 備註

- 單的 `status` 已改 `doing`、`plan` 填上這份。
