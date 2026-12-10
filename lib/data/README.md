# lib/data

資料入口(對照 `docs/architecture.md`):網站唯一讀品牌資料檔的地方,只在打包時跑。

## 檔案

- `loadBrands.ts`:讀資料檔、解析 JSON、用 `parseBrandsFile` 驗證,回傳 `BrandsFile`。

## 對外的接口

`loadBrands(): BrandsFile`、`DEFAULT_BRANDS_FILE`、`BRANDS_FILE_ENV`。

## 改的時候注意

- 只能引用 `lib/brands`;可以讀檔。
- 讀哪個檔:環境變數 `BRANDS_FILE`(去頭尾空白後為空就用 `data/brands.json`),相對路徑以 `process.cwd()` 為準。
- 找不到檔、不是 JSON、格式不對都直接丟錯,讓打包失敗;每次呼叫都重讀檔案,不做快取。
