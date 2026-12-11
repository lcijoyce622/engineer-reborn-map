# app/_components/brand

品牌詳細面板(畫面層)和網址上的 `?brand=<id>`。清單頁和地圖頁共用。

## 檔案

- `useBrandUrl.ts`:`BRAND_PARAM`、`brandIdFrom`、`useBrandUrl`;打開用 `pushState`(按上一頁先關面板),關閉時退回上一筆或直接拿掉參數。
- `BrandDetail.tsx`:面板內容:標籤、公司、總投資、轉生費用(每列附來源連結;沒有金額時顯示費用說明和看原頁連結)、職業情報、聯絡方式、資料來源、免責聲明。
- `BrandPanel.tsx`:768px 以上用 `SidePanel`,以下用 `BottomSheet`(開啟時 85% 高)。
- `useIsMobile.ts`:監聽 `(max-width: 767px)`,打包時回 `false`。
- `contactLinks.ts`:`telHref`、`mailtoHref`。

## 對外的接口

- `BrandPanel({ brand, onClose })`
- `useBrandUrl(brands, search)` 回 `{ brand, openBrand, closeBrand }`;`brandIdFrom(params, brands)`
- `BrandDetail({ brand })`、`telHref`、`mailtoHref`

地圖頁(T-008)用法:`const { brand, openBrand, closeBrand } = useBrandUrl(brands, search)`,點地圖上的點呼叫 `openBrand(id)`,版面最後放 `<BrandPanel brand={brand} onClose={closeBrand} />`。`search` 的讀法同篩選模組(`SearchParamsReader`)。

## 改的時候注意

- 改網址第一個參數一律傳 `null`(原因見 `filters/README.md`)。
- 外連一律 `target="_blank" rel="noopener noreferrer"`;`tel:`、`mailto:` 由畫面組;爬來的文字只放進 JSX 文字。
- 文字取自 `theme.copy.brand`。
- 改完跑 `npx vitest run tests/unit/brand-contact.test.ts` 和 `npx playwright test tests/e2e/list.spec.ts tests/e2e/fees.spec.ts`。
