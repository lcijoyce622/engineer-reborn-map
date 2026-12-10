# 軟體工程師失業轉生地圖 設計規範

更新:2026-12-10。範例頁:`/design`。設計圖:`design/mockups/v1-visual.html`。數值以全域樣式檔(`app/globals.css`)的 token 為準,特效(亮面、提示框外框、進場動畫)在 `app/styles/effects.css`;這份只寫用法和規則。

## 總覽

內容型加一點工具型:看地圖、比數字、點去官網。給想轉職開店的工程師用,電腦和手機都會看。整體是卡通手遊風:圓角、粗外框、亮面按鈕、職業各有自己的顏色,文字一律放在淺色底或深藍底上,保持好讀。

## 風格方向

選定:**B3 卡通手遊加色**(參考圖 `design/references/T-002-gemini-B1.jpg`,小樣 `design/mockups/T-002-directions.html`)。藍綠漸層頂欄、職業色亮面按鈕、水滴地圖點、粉框小卡加緞帶、深藍系統提示框(青綠斜面框、金線、四角星星徽章、軟布條緞帶)、進度條前端放笑臉星星。

四輪小樣的截圖在 `design/references/directions/`。沒選的方向:

- 像素冒險、系統視窗(深色):看過小樣沒選。
- 星際艦橋、霓虹賽博(半透明深色):字難讀。
- 糖果繽紛、派對街機(B 的前兩版):還不夠活潑,改照 Gemini 參考圖做成 B3。

## 顏色

- 原始色:深藍(文字、深色底)、奶油(頁面底)、青綠(主要操作)、天藍(頁籤、頂欄)、金黃(第二操作、選取、星星)、粉紅(卡片框、緞帶),加上紅、綠狀態色。只在 `app/globals.css` 出現色碼。
- 用途色:底色(`bg-page`、`bg-surface`、`bg-surface-sunken`、`bg-surface-dark`、`bg-action-primary`、`bg-action-gold`、`bg-overlay`、`bg-tab`、`bg-ribbon`)、文字(`text-primary`、`text-secondary`、`text-inverted`、`text-on-gold`、`text-link`、`text-error`、`text-ribbon`)、邊框(`border-default`、`border-strong`、`border-focus`、`border-focus-on-dark`)。
- 職業色:每個職業一組實心色和下緣色(`--color-job-<職業 id>`、`--color-job-<職業 id>-edge`),篩選按鈕、標籤、地圖點都用它;頁面從 `theme.assets.jobs[id].colorVar` 拿變數名。
- 資金門檻色:由便宜到貴綠、黃、橘、紅,未公開紫(`--color-tier-<門檻 id>`)。
- 深色模式:不做,只有一套配色。

規則:

- **主要操作只有一個**:每個畫面一個青綠主要按鈕;金黃按鈕用在系統提示框和第二重要的操作。
- **文字底色**:文字只放在用途色的底上;職業色、門檻色底上的字一律 `text-primary`(深藍),對比都過 4.5:1(範例頁「對比檢查」)。
- **不只靠顏色**:職業同時有圖示和名稱;門檻同時有圖示和名稱。
- **主要按鈕的高光只在上面三成**:白字所在的範圍底色都夠深,對比過 4.5:1;改亮面時要重量一次。
- **半透明**:高光、遮罩、陰影用 `--white-a*`、`--navy-a*`、`--black-a25`,不寫 rgb 數值。

## 字

系統字型(蘋方、Noto Sans TC、微軟正黑體),不載網路字型。

| 樣式 | 用在 |
|---|---|
| `type-display` | 開場大標、logo 字 |
| `type-heading` | 頁面、區塊標題、系統提示框標題 |
| `type-title` | 卡片標題、品牌名 |
| `type-body` | 內文 |
| `type-body-sm` | 卡片、表格內文 |
| `type-button`、`type-button-sm`、`type-button-lg` | 按鈕(依大小) |
| `type-chip` | 標籤、篩選按鈕、緞帶 |
| `type-caption` | 日期、小字說明 |
| `type-money` | 金額(等寬數字) |

## 版面

- 間距只用 Tailwind 這幾格:0.5、1、2、3、4、6、8、10、12、16、20、24(2～96px)。
- 手機(640px 以下)所有可以按的東西至少 44px 高;電腦上小按鈕 32px。
- 骨架(頂欄、側欄、地圖、手機底部分頁)見設計圖,由版面外框單(T-004)做。

## 層次

- 浮起靠「下緣厚邊」:按鈕、卡片、標籤底下一條同色系深色邊(`0 4px 0 <深色>`),按下時厚邊變薄,不移動元件。
- 陰影兩級:`shadow-raised`(卡片)、`shadow-overlay`(面板、提示框)。
- 遮罩:`bg-overlay`,只在系統提示框後面。

## 形狀

- 圓角:`rounded-pill`(標籤、篩選按鈕、頁籤)、`rounded-control`(按鈕)、`rounded-card`(卡片)、`rounded-panel`(側邊和底部面板)、`rounded-dialog`(系統提示框)。
- 卡片外框粉紅、選取時換金黃加一圈淡金光;卡片左上可以掛緞帶(職業名)。

## 動態變數

- 時間:`--duration-fast` 150ms(滑過、小元件)、`--duration-base` 200ms(面板、提示框進場)、`--duration-slow` 250ms(篩選按鈕選取時彈一下)。
- 曲線:`--ease-enter`、`--ease-exit`,同一條減速曲線。
- 彈一下:選取篩選按鈕時放大到 `--pop-scale`(1.05)再回來。
- 面板、底部面板、提示框:進場淡入加位移(右側 16px、下方 8px);關閉不做動畫。
- 系統開了「減少動態」:只淡入,不位移、不彈。

## 元件

範例頁 `/design` 收了下面這些。能點的元件(按鈕、篩選按鈕、可點的卡片)都有一般、滑過、按下、焦點、停用、選取;不能點的(標籤)只有樣式;面板和提示框用打開、關閉示範。程式在 `components/ui/`。

- 按鈕 `Button`:`primary`、`gold`、`secondary`、`ghost`、`ghostOnDark`;`sm`、`md`、`lg`。
- 標籤 `Tag`:`solid`(職業色、門檻色實心)、`soft`(白底彩框)。
- 篩選按鈕 `FilterChip`:沒選白底彩框、選了實心加右上星星。
- 卡片 `Card`:粉框、可掛緞帶、可點可選取。
- 側邊面板 `SidePanel`、手機底部面板 `BottomSheet`(`peek`／`full`)、系統提示框 `SystemDialog`。
- 圖示 `Icon`:載不到時顯示文字(職業名稱)。

## 表現

- 表現強度:活潑。
- 每個畫面的主角:開場 → 系統提示框;地圖頁 → 地圖上的職業點;清單頁 → 品牌表格;詳細面板 → 總投資金額。
- 用了哪些形狀:轉生職業 → 職業色加圖示;資金門檻 → 門檻色加寶物圖示(1 枚金幣到問號寶箱);符合的品牌數 → 進度條加笑臉星星;資料量多的地方 → 皇冠群組點。
- 招牌互動:篩選 → 按下去變實心、彈一下、冒出星星;地圖 → 點了跳小卡;開場 → 兩顆「是」。
- 招牌元件:系統提示框(緞帶、四角徽章)、亮面按鈕。
- 彈一下:放大 1.05、250ms,只用在篩選按鈕選取。

## 跟通用規則不同的地方

表現強度是活潑、使用者選定的風格,所以這些地方不照通用設計規則:

- 字重用到 700～900(通用規則上限 600):卡通手遊風的粗字。
- 按鈕用亮面漸層、頂欄用藍綠漸層、系統提示框底用放射漸層(通用規則底色不用漸層)。
- 緞帶、星星、皇冠、徽章這類裝飾。
- 裝飾性的邊框和高光(卡片粉框、提示框外框、亮面高光)直接用原始色,不另開用途色。
- 篩選按鈕選取時彈一下。

## 素材

- 來源:Gemini 生成,原創(不仿任何現有遊戲、作品、真實品牌招牌)。指令和規格:`design/references/T-002-icon-prompts.md`;原圖(縮到 1024px 寬)在 `design/references/gemini/`。
- 位置:`public/theme/default/`(`jobs/`、`tiers/`、`ui/`、`intro/`、`brand/`),WebP 透明底;對照表 `theme/default/assets.ts`,頁面只從 `@/theme` 拿。
- 切圖步驟見 `theme/README.md`。

## 文案

- 語氣:工程師自嘲、遊戲系統口吻,不取笑真實品牌和店員(`docs/humor.md`)。
- 文案集中在 `theme/default/copy.ts`;用語(轉生職業、資金門檻)見 `docs/product.md`。

## 該做與不該做

- 該:新元件先放進範例頁,每種狀態都畫出來,跑 `tests/e2e/design.spec.ts`。
- 該:職業、門檻相關的顏色和圖示一律從 `theme.assets` 拿。
- 不該:在元件或頁面寫色碼、內建色票 class(`zinc-`、`gray-`)或不在清單的間距。
- 不該:按下時移動按鈕、用 emoji 或 ✕ 字元當圖示。
