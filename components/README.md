# components

共用元件(對照 `docs/architecture.md`「共用元件」):按鈕、標籤、面板這類跟品牌無關的元件。只收 props,不引用 `lib/`、`app/`、`theme/`(lint 擋);圖片和文案由頁面從 `@/theme` 拿了再傳進來。

## 檔案

- `ui/Button.tsx`:按鈕。外觀 `primary`(青綠亮面)、`gold`(金黃亮面)、`secondary`(白底粗框)、`ghost`(純文字)、`ghostOnDark`(深色底上的純文字);大小 `sm`、`md`、`lg`,手機一律至少 44px 高。`buttonClass()` 給 `<a>` 套同樣外觀。
- `ui/Tag.tsx`:標籤(職業、資金門檻)。`solid` 實心亮面、`soft` 白底彩框;`accentStyle()` 把顏色變數傳進去。
- `ui/FilterChip.tsx`:篩選按鈕,真的 `<button aria-pressed>`;選了變實心、右上角放 `badge`、彈一下。
- `ui/Card.tsx`:粉框卡片,可加左上緞帶;`interactive` 時變成按鈕,有滑過、按下、選取、停用。
- `ui/SidePanel.tsx`:右側滑出的面板;關閉按鈕的名稱由 `closeLabel` 傳進來;`backdrop` 給了時面板外蓋遮罩、點遮罩關閉、Tab 留在面板裡。
- `ui/PanelBackdrop.tsx`:面板後面的半透明遮罩(`bg-overlay`),點了關閉,關閉時淡出;`SidePanel`、`BottomSheet` 的 `backdrop` 用它。
- `ui/usePresence.ts`:彈出層關閉時先留在畫面上跑退場動畫,動畫結束(最晚 1 秒)才拿掉;`SidePanel`(往右滑出)、`BottomSheet`(往下滑出)用它。關閉中帶 `data-closing`。
- `ui/BottomSheet.tsx`:手機底部拉起面板,`peek`／`full` 兩段,把手按鈕切換;按鈕名稱由 `labels` 傳進來;`bottomInset` 讓面板和遮罩底邊離底部那麼高;`backdrop` 同 `SidePanel`。
- `ui/SystemDialog.tsx`:遊戲系統提示框(深藍底、斜面外框、緞帶、四角徽章),焦點困在框內;`hero` 給了時放角色圖(`data-dialog-hero`):未滿 1024px 在標題上面,1024px 以上站在框左邊。
- `ui/Icon.tsx`:主題圖片;載不到時改顯示文字。
- `ui/CloseIcon.tsx`:關閉按鈕用的叉叉圖示。
- `ui/useDialogFocus.ts`:彈出層共用的鍵盤行為(打開時焦點移進去、Esc 關閉、關閉後焦點回去、可選擇困住 Tab)。
- `ui/cx.ts`:把條件成立的 class 串起來。

## 對外的接口

- `Button`、`buttonClass`、`ButtonVariant`、`ButtonSize`
- `Tag`、`accentStyle`
- `FilterChip`、`Card`、`SidePanel`、`BottomSheet`(`SheetSnap`)、`SystemDialog`、`Icon`
- `useDialogFocus`、`cx`

## 改的時候注意

- 顏色、圓角、陰影、時間只用 `app/globals.css` 的 token;亮面(`gloss-primary`、`gloss-gold`、`gloss-accent`、左上亮點 `gloss-spark`)、提示框外框、進場動畫(`enter-fade`、`enter-right`、`enter-rise`、`pop-once`)寫在 `app/styles/effects.css`,按下和選取也在同一個 utility 裡整串重寫。
- 給人看的字(按鈕的無障礙名稱也算)不寫在元件裡,由 props 傳進來。
- 範例頁用 `data-preview="hover" | "active" | "focus"` 強制顯示狀態;新增互動元件時,滑過、按下的樣式也要寫一份 `data-[preview=…]:`。
- 彈出元件關閉不做動畫(`open` 為 false 直接不渲染);進場動畫只在 `motion-safe:` 加位移。
- 改完跑 `npx playwright test tests/e2e/design.spec.ts`(狀態、44px、焦點框、對比、減少動態都在這支)。
