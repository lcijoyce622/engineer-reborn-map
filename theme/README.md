# theme

主題素材(對照 `docs/architecture.md`「主題素材」):給人看的文案和圖片對照表。頁面只從 `@/theme`(`index.ts`)拿,不直接引用 `theme/default`(lint 擋);之後要換主題(W-004)只換這一層和 `public/theme/<主題>/`。

## 檔案

- `index.ts`:唯一入口,匯出 `theme`(`copy`、`assets`)、`INDUSTRY_IDS`、`MONEY_TIER_IDS` 和型別。
- `types.ts`:`ThemeCopy`、`ThemeAssets`;`IndustryId`、`MoneyTier`、`INDUSTRY_IDS`、`MONEY_TIER_IDS` 從 `lib/brands/constants.ts` 轉手。
- `default/copy.ts`:開場、載入中、空結果、地圖錯誤、404、斷線、頁尾小字彩蛋(`easterEggs`)的文案(原文見 `docs/humor.md`),和共用元件按鈕的無障礙名稱(關閉、展開、收起)、外框(頂欄、分頁、頁尾)、關於頁、篩選(`filters`)、清單頁(`list`)、品牌面板(`brand`)的文字。文案裡的 `{名稱}` 由 `app/_components/fillCopy.ts` 填值。
- `default/assets.ts`:18 個職業、5 級資金門檻(名稱、圖示路徑、顏色變數名)、8 個介面裝飾、開場角色、logo。職業名和門檻名稱只放這裡(`docs/tech-v1.md` 決策紀錄)。

## 對外的接口

- `theme.copy`、`theme.assets`
- `INDUSTRY_IDS`、`MONEY_TIER_IDS`
- 型別 `Theme`、`ThemeCopy`、`ThemeAssets`、`ColoredAsset`、`IndustryId`、`MoneyTier`、`UiAssetName`

## 圖片怎麼來

1. 照 `design/references/T-002-icon-prompts.md` 的指令請 Gemini 生成透明底 PNG(一張圖裡多個圖示,彼此留空隙)。
2. 原圖縮到 1024px 寬放 `design/references/gemini/`(原檔太大不進 repo)。
3. 切圖:用透明度找出每個圖示的範圍(把旁邊的小閃光併進同一塊),由上到下、由左到右排序,裁出來加 8% 邊距、置中貼到透明正方形,縮到規格尺寸(圖示 128×128、開場角色 480×720)。
4. 轉 WebP(品質 85,超過檔案上限每次降 5),照規格表的檔名放進 `public/theme/default/`。

## 改的時候注意

- 顏色變數名在 `assets.ts` 逐字寫出,不用樣板字串拼:樣式工具只輸出原始碼裡寫完整的變數。
- 新增或改名圖片,同時改 `assets.ts`;`npm run test:unit`(對照表完整)和 `tests/e2e/design.spec.ts` 的 UI-06(檔案存在、尺寸、大小)會檢查。
