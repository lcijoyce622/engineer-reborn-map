# app/_components/filters

篩選(畫面層):網址參數 ↔ 篩選條件、職業和資金門檻的按鈕、手機篩選整頁。清單頁和地圖頁共用。

## 檔案

- `filterParams.ts`:參數名(`FILTER_PARAM`)、`EMPTY_FILTER`、`filterFromSearchParams`、`filterToSearchParams`、`toggleIndustry`、`toggleTier`、`countActiveFilters`。
- `useFilterUrl.ts`:`useFilterUrl(search)` 把上層讀到的網址參數轉成條件,`updateFilter` 用 `history.replaceState` 改網址。
- `FilterPanel.tsx`:職業、資金門檻兩組可複選按鈕;有傳 `summary` 才顯示「符合 N / 全部 M」和進度條,有傳 `onClear` 才放「清除篩選」。
- `MobileFilterDialog.tsx`:手機篩選整頁,改的是草稿,按底部「看 N 個結果」才套用。

## 對外的接口

- `FilterPanel({ filter, onToggleIndustry, onToggleTier, summary?, onClear? })`
- `MobileFilterDialog({ open, onClose, filter, onApply, countFor })`
- `useFilterUrl(search)`、`filterFromSearchParams`、`filterToSearchParams`、`toggleIndustry`、`toggleTier`、`countActiveFilters`

地圖頁(T-008)用法:`useFilterUrl(search)` 拿 `filter`,用 `matchesFilter(brand, filter)` 篩地圖上的點;電腦把 `FilterPanel` 放側欄,`onToggleIndustry`、`onToggleTier` 傳 `(id) => updateFilter((c) => toggleIndustry(c, id))`;手機用 `MobileFilterDialog`,`onApply` 只改 `industries`、`tiers`,搜尋字不動。`search` 用 `app/_components/SearchParamsReader.tsx` 讀(外面包 `<Suspense fallback={null}>`,只包它,不包畫面,讀到網址時畫面才不會重建;寫法照 `ListView.tsx`)。

## 改的時候注意

- 網址只有 `industry`、`tier`、`q` 三個參數,`updateFilter` 不動其他參數(例如 `brand`)。
- 改網址第一個參數一律傳 `null`;傳 `history.state` 會帶 Next 的內部標記,`useSearchParams` 就不更新。
- 文字取自 `theme.copy.filters`;職業色、門檻色用 `theme.assets` 的變數名放進 `style`,不拼 class 名。
- 改完跑 `npx vitest run tests/unit/list-filters.test.ts` 和 `npx playwright test tests/e2e/list.spec.ts`。
