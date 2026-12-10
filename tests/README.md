# tests

## 檔案

- `unit/smoke.test.ts`:Vitest 煙霧測試,確認測試工具能跑。
- `e2e/smoke.spec.ts`:Playwright,測首頁(UI-01)和試做地圖(UI-02、UI-03);地圖圖磚請求在測試裡攔截,不打外網。

## 怎麼跑

- 單元測試:`npm run test:unit`(只跑 `**/*.test.ts`,排除 `tests/e2e/`)。
- e2e:`npm run test:e2e`(先 `npm run build`,再用 `scripts/serve-static.mjs` 開在 3100;只跑 Chromium)。第一次要 `npx playwright install chromium`。

## 對外的接口

沒有。

## 改的時候注意

- 新的單元測試檔名用 `*.test.ts`,e2e 用 `*.spec.ts` 放 `tests/e2e/`。
- 根目錄設定檔和 `tests/` 受 lint 限制,不能引用 `node:fs`(`docs/architecture.md`)。
