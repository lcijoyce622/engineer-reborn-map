# app/_components/list

清單頁(`/list/`)的畫面層:電腦表格、手機卡片、工具列、空結果。

## 檔案

- `ListView.tsx`:持有讀到的網址參數;打包出來的 HTML 是「沒篩選的完整清單」,進瀏覽器讀到網址後,同一個清單畫面套用網址上的篩選和面板(不重建)。讀到之後 `main` 帶 `data-url-ready`,測試用它判斷套用完了。
- `ListScreen.tsx`:版面(左側篩選欄、右側內容、面板),持有排序、搜尋框文字、手機篩選整頁的開關。電腦版高度是一個畫面(扣掉頂欄和頁尾),篩選和表格各自捲動。
- `ListToolbar.tsx`:搜尋框(最多 30 字)、排序選單、手機的「篩選」按鈕。
- `BrandTable.tsx`:電腦表格(768px 以上),品牌名是按鈕,整列也可以點;表格自己捲動,標題列固定在上面。
- `BrandCards.tsx`:手機卡片(767px 以下)。
- `EmptyResult.tsx`:沒有符合的品牌時的畫面和「清除篩選」。

## 對外的接口

`ListView({ brands })`(給 `app/list/page.tsx`)。

## 改的時候注意

- 表格和卡片各自寫 `hidden md:block`／`md:hidden`,共用樣式常數不放顯示方式(`docs/pitfalls.md`)。
- 排序和搜尋框文字只存在畫面狀態,排序不進網址;搜尋字進網址的 `q`。
- 爬來的文字只放進 JSX 文字,不用 `dangerouslySetInnerHTML`。
- 本機看畫面:`BRANDS_FILE=data/fixtures/brands.sample.json npm run dev`;改完跑 `npx playwright test tests/e2e/list.spec.ts`。
