# app/_components/intro

開場(畫面層)的瀏覽器紀錄:開場看過沒存在 `localStorage`。

## 檔案

- `introSeen.ts`:`INTRO_SEEN_KEY` 紀錄的鍵、`clearIntroSeen` 清掉「看過」紀錄(瀏覽器擋儲存時不丟錯)。

## 對外的接口

`INTRO_SEEN_KEY`、`clearIntroSeen()`(給 `shell/ReplayIntroButton.tsx`)。

## 改的時候注意

- 鍵名前綴固定 `reborn-map:`(`docs/architecture.md`「瀏覽器設定」)。
- 讀取和寫入「看過」由開場元件(T-010)加在這個檔。
- 改完跑 `npx playwright test tests/e2e/shell.spec.ts tests/e2e/design.spec.ts`。
