# app/_components/intro

開場(畫面層):第一次進地圖頁時跳出的系統提示,和「看過沒」的瀏覽器紀錄(`localStorage`)。

## 檔案

- `introSeen.ts`:`INTRO_SEEN_KEY` 紀錄的鍵、`INTRO_SEEN_VALUE` 看過時存的值;`readIntroSeen` 讀(值是 `"1"` 才算看過,讀不到當沒看過)、`markIntroSeen` 記下看過、`clearIntroSeen` 清掉;瀏覽器擋儲存時都不丟錯。
- `introStatus.ts`:`nextIntroStatus(status, event)`,開場 `checking → unseen → showing → dismissed`(或 `checking → dismissed`)。
- `useIntro.ts`:`useIntro()` 回 `{ status, dismiss }`;打包時是 `checking`,進到瀏覽器後等畫面畫完一格才讀紀錄、再等一格才顯示。
- `IntroDialog.tsx`:開場提示框(`SystemDialog`),兩顆「是」、「略過」、Esc 都呼叫 `onDismiss`;內文的職業數由外面傳進來。

## 對外的接口

`useIntro`、`IntroDialog`(給 `map/MapView.tsx`);`INTRO_SEEN_KEY`、`clearIntroSeen()`(給 `shell/ReplayIntroButton.tsx`)。

## 改的時候注意

- 鍵名前綴固定 `reborn-map:`(`docs/architecture.md`「瀏覽器設定」);讀寫只在 `introSeen.ts`。
- 開場只掛在地圖頁;開場關掉前地圖頁不開品牌面板(從分享連結第一次進站時先看開場)。
- e2e 預設帶「看過開場」(`tests/e2e/introState.ts`),開場測試自己清空(`docs/pitfalls.md`)。
- 改完跑 `npx vitest run tests/unit/intro.test.ts` 和 `npx playwright test tests/e2e/intro.spec.ts tests/e2e/shell.spec.ts tests/e2e/design.spec.ts`。
