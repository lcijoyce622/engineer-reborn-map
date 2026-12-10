# crawler

爬蟲層(對照 `docs/architecture.md`):在本機手動跑,抓品牌官網、整理成品牌資料檔。只引用品牌領域 `lib/brands/`。

## 檔案

- `sourceSchema.ts`:品牌名單的格式驗證(`brandSourceSchema`、`brandSourcesSchema`)和型別 `BrandSource`。欄位規則直接取 `lib/brands/schema.ts` 的同名欄位。
- `sources.ts`:品牌名單 `BRAND_SOURCES`,一個品牌一筆;調查結果見 `docs/brand-survey.md`。

## 對外的接口

`BRAND_SOURCES`、`brandSourceSchema`、`brandSourcesSchema`、`BrandSource`。

## 改的時候注意

- 新增品牌前,先由人打開官網確認是正牌、沒有轉到別的網站,再照 `docs/brand-survey.md` 的欄位記一列。
- 名單不收個人姓名和手機;網址只收 https。
- 解析規則(`adapter`)還沒有,由 T-006 加(`docs/tech-v1.md`「共用接口」)。
- 改名單或格式後跑 `npx vitest run tests/unit/crawler-sources.test.ts`。
