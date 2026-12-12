# lib/brands

品牌領域(對照 `docs/architecture.md`):品牌資料的格式、常數、規則和顯示格式。純計算,爬蟲和網站共用。

## 檔案

- `constants.ts`:產業、資金門檻、費用項目、排序、錯誤代碼、顯示文字等常數。轉生職業名、門檻名稱、圖示和顏色不在這裡,在主題素材 `theme/`(`docs/tech-v1.md` 決策紀錄)。
- `schema.ts`:zod 格式驗證(`brandSchema`、`brandsFileSchema`、`moneySchema` 每筆帶來源、`moneyValueSchema` 不含來源、`feeNoteSchema` 費用說明)和 `parseBrandsFile`。資料格式版本 2。
- `types.ts`:型別,由 schema 推出(含 `MoneyValue` 不含來源的金額),另有 `Result`、`BrandFilter`。
- `derive.ts`:`moneyTierOf` 算資金門檻、`matchesFilter` 篩選、`sortBrands` 排序、`countIndustries` 資料裡有幾種職業(開場的「偵測到 N 種」)。
- `format.ts`:`formatMoney` 金額顯示、`formatCount` 數量顯示、`formatDate` 台灣時間日期(`YYYY-MM-DD`)、`formatStoreCount` 門市數(直營／加盟)、`formatArea` 坪數、`isMoneyDisclosed` 金額有沒有公開。

## 對外的接口

`parseBrandsFile(input: unknown)`、`moneyTierOf`、`matchesFilter`、`sortBrands`、`formatMoney`、`formatCount`、`formatDate`、`formatStoreCount`、`formatArea`、`isMoneyDisclosed`,以及 `constants.ts` 的常數和 `types.ts` 的型別。

## 改的時候注意

- 日期顯示固定用 `constants.ts` 的 `DISPLAY_TIME_ZONE`(台灣時間)。
- 不能引用 `node:fs`、`fs` 和其他層(`eslint.config.mjs`)。
- `schema.ts` 和 `types.ts` 之間只能用 `import type` 互相引用。
- 網址欄位只收 https;所有 schema 用 `strictObject`,不認得的欄位會被擋。
- 顯示用的文字從 `constants.ts` 的 `MONEY_TEXT`、`EMPTY_VALUE_TEXT`、`STORE_TEXT`、`AREA_TEXT`、`META_SEPARATOR`(同一行兩段資訊的「 · 」)取,不寫死在 `format.ts`。
- 改格式或規則後跑 `npx vitest run tests/unit`。
