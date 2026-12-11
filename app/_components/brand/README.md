# app/_components/brand

品牌詳細面板(畫面層)和網址上的 `?brand=<id>`。清單頁和地圖頁共用。

## 檔案

- `useBrandUrl.ts`:`BRAND_PARAM`、`brandIdFrom`、`useBrandUrl`;打開用 `pushState`(按上一頁先關面板),關閉時退回上一筆或直接拿掉參數。
- `BrandDetail.tsx`:面板內容:標籤、公司、總投資、轉生費用(每列附來源連結;沒有金額時顯示費用說明和看原頁連結)、職業情報、聯絡方式、資料來源、免責聲明。
- `BrandPanel.tsx`:768px 以上用 `SidePanel`,以下用 `BottomSheet`(開啟時 85% 高);兩種都開遮罩(`backdrop`),點遮罩關閉,面板開著時不能直接點後面的品牌;`sheetBottomInset` 給了時,手機面板底邊停在離底那麼高(清單頁、地圖頁都傳 `BOTTOM_TABS_HEIGHT`,停在底部分頁上方;底部分頁層級 45 在面板上面)。手機判斷用 `app/_components/useIsMobile.ts`。
- `contactLinks.ts`:`telHref`、`mailtoHref`。

## 對外的接口

- `BrandPanel({ brand, onClose, sheetBottomInset? })`
- `useBrandUrl(brands, search)` 回 `{ brand, openBrand, closeBrand }`;`brandIdFrom(params, brands)`
- `BrandDetail({ brand })`、`telHref`、`mailtoHref`

地圖頁用法見 `app/_components/map/MapScreen.tsx`:點地圖上的點(手機)或小卡按鈕(電腦)呼叫 `openBrand(id)`,版面最後放 `<BrandPanel brand={brand} onClose={closeBrand} sheetBottomInset={…} />`。

## 改的時候注意

- 改網址第一個參數一律傳 `null`(原因見 `filters/README.md`)。
- 外連一律 `target="_blank" rel="noopener noreferrer"`;`tel:`、`mailto:` 由畫面組;爬來的文字只放進 JSX 文字。
- 文字取自 `theme.copy.brand`。
- 費用、職業情報表格的外框用真的邊框(`border-2`),不用內側陰影:內側陰影會被左欄的底色蓋掉。
- 改完跑 `npx vitest run tests/unit/brand-contact.test.ts` 和 `npx playwright test tests/e2e/list.spec.ts tests/e2e/fees.spec.ts tests/e2e/map.spec.ts`。
