# app/_components/shell

版面外框(畫面層):頂欄、手機底部分頁、頁尾,由 `app/layout.tsx` 套在每一頁。

## 檔案

- `navItems.ts`:三個分頁清單(`NAV_ITEMS`)、`navIdOf` 網址對到目前分頁;網址取自 `../links.ts`。
- `SiteHeader.tsx`:頂欄,網站名稱、資料更新日期;手機只留網站名稱。
- `TopNav.tsx`:電腦版頁籤(地圖、清單)和關於連結,目前頁標 `aria-current`。
- `BottomTabs.tsx`:手機底部三分頁。
- `SiteFooter.tsx`:頁尾,手機的資料更新日期、重看開場、OpenStreetMap 標示、GitHub 原始碼。
- `ReplayIntroButton.tsx`:清掉開場「看過」紀錄後整頁重新載入地圖頁。
- `FooterEasterEgg.tsx`:頁尾小字彩蛋(`data-shell="easter-egg"`);打包時是第一句,進到瀏覽器後隨機換一句,同一次瀏覽換頁不換句。
- `easterEgg.ts`:`pickIndex(random, length)`,把 0～1 的亂數換成陣列位置。

## 對外的接口

`SiteHeader`、`SiteFooter`、`BottomTabs`(給 `app/layout.tsx`);`navIdOf`(給測試)。

## 改的時候注意

- 文字取自 `theme.copy.shell`,不寫死在元件裡。
- 767px 以下用底部分頁,768px 起用頂欄頁籤;斷點是 `md`。
- 電腦版頁尾不能變高:地圖頁、清單頁的高度扣掉了頁尾(`docs/pitfalls.md`);彩蛋在 768px 以上跟連結同一列。
- 改完跑 `npx vitest run tests/unit/intro.test.ts` 和 `npx playwright test tests/e2e/shell.spec.ts tests/e2e/not-found.spec.ts tests/e2e/design.spec.ts`。
