# data

品牌資料檔(對照 `docs/architecture.md`):網站打包時讀的資料,格式見 `lib/brands/schema.ts`。

## 檔案

- `brands.json`:正式資料檔,由爬蟲 `npm run crawl` 產生(`crawler/README.md`)。
- `geocode-cache.json`:地址轉座標的快取(`{ 地址: { lat, lng, at } }`);地址沒變就不重查 Nominatim。由爬蟲讀寫。
- `fixtures/brands.sample.json`:範例資料,19 個虛構品牌,涵蓋 18 個產業、5 個資金門檻和極端值;e2e 打包用它。

## 對外的接口

網站只由 `lib/data/loadBrands.ts` 讀取;只有爬蟲寫入;設環境變數 `BRANDS_FILE=data/fixtures/brands.sample.json` 可改讀範例檔。

## 改的時候注意

- 改完用範例檔跑 `npx vitest run tests/unit`(ACT-09、ACT-10 會檢查範例檔)。
- 範例檔網址一律用 `example.com` 子網域,統編、LINE 只有 pearl-lab 有(虛構的號碼和網址),其餘 `null`,不放真實個資。pearl-lab 補了保證金、裝潢設備、說明會、坪數,donshan-duck 沒有專線和 email,給清單和面板測試用。
