# 軟體工程師失業轉生地圖 技術設計 v1

更新:2026-12-10。對應產品規劃:`docs/product.md`。

## 總覽

沒有伺服器。爬蟲在本機手動跑(加新品牌時只抓新的,想更新時再全部重抓,不排程),把品牌整理成一份資料檔存進程式碼庫;推上去後 Cloudflare Pages 自動用 Next 靜態輸出重新打包。打包時讀資料檔,產生地圖頁、清單頁、每個品牌各一頁(SEO);瀏覽器只拿到靜態檔,不再打任何 API。

## 品質屬性

| 排序 | 品質 | 情境(可以檢查) | 怎麼做到 | 刻意不做 |
|---|---|---|---|---|
| 1 | 資料可信 | 某品牌官網改版、抓不到時,那個品牌保留上一次的資料並標「可能過時」;其他品牌照常更新;資料檔不會被寫成壞的或清空 | 逐品牌各自成功／失敗,失敗或抓回來是空的就保留上次資料;寫檔前整份驗證;資料檔進版本控制可退回 | 不做人工審核後台:30 個品牌靠 GitHub 上的差異比對就看得出變化 |
| 2 | 零花費且安全 | 網站沒有可以被打的伺服器和資料庫;前端原始碼和打包結果裡找不到任何金鑰 | 純靜態輸出;v1 不接 Supabase;爬來的文字一律當純文字顯示,連結只收 `https:` | 不做登入、不收使用者資料 |
| 3 | 手機上快 | 手機 4G 打開清單頁 3 秒內看到品牌;清單頁不下載地圖程式 | 打包時就輸出完整清單,進到瀏覽器後才套用網址上的篩選;地圖程式只在地圖頁、只在瀏覽器載入 | 不做離線使用 |

沒排進前三:擴展性(約 100 個品牌、全靜態)、多語系(只做台灣)。

## 領域

| 名詞 | 程式名稱 | 意思 |
|---|---|---|
| 品牌 | `Brand` | 一個開放加盟的品牌;網站上的一筆資料 |
| 產業／轉生職業 | `IndustryId` | 18 種之一;每種對應一個轉生職業名稱 |
| 資金門檻 | `MoneyTier` | 依總投資最小值分的 5 級:遣散費就夠／要動到存款／要動到退休金／需要富爸爸天賦／大人的祕密 |
| 金額 | `Money` | 官網原文加整理後的最小值、最大值;兩個都沒有＝未公開 |
| 地點 | `BrandLocation` | 品牌在地圖上的點;v1 只有總部一筆 |
| 品牌名單 | `BrandSource` | 爬蟲要抓哪些品牌、從哪個網址抓、用哪個解析規則 |
| 解析規則 | `BrandAdapter` | 一個品牌一個,把官網內容轉成品牌欄位 |
| 抓取紀錄 | `source` | 資料來源網址和抓取時間 |

不變的規則:

- `Brand.id` 建了就不改(網址 `/brands/<id>` 和分享連結靠它);只能用英文小寫、數字、`-`。
- 產業只有 18 種、資金門檻只有 5 級,定義在 `lib/brands/constants.ts`。
- 資金門檻由總投資最小值算出,不存在資料檔裡;最小值沒有就是「大人的祕密」。
- 品牌狀態只有 `fresh`(最近一次抓成功)和 `stale`(最近一次失敗,用上次的資料)。`stale` 不會自動拿掉,下次抓成功就回到 `fresh`。
- 資料檔裡的品牌只來自品牌名單;從名單移除的品牌,下一次跑就拿掉。
- 不收個人姓名、個人手機;聯絡方式只收公司層級。

## 領域事件

不需要:流程只有「爬蟲產出資料檔 → 打包 → 顯示」一條,使用者只能看不能改。

## 模組

| 模組 | 做什麼 | 對應故事地圖的活動 | 位置 | 新增／沿用／要改 |
|---|---|---|---|---|
| 品牌領域 | 品牌型別與格式驗證、產業和資金門檻常數、算資金門檻、篩選、排序、顯示用金額格式;純計算 | 共用 | `lib/brands/` | 新增 |
| 資料入口 | 唯一讀品牌資料檔的地方;讀檔、驗證、回傳品牌清單(打包時跑);檔案位置預設 `data/brands.json`,環境變數 `BRANDS_FILE` 可換成範例檔 | 共用 | `lib/data/` | 新增 |
| 主題素材 | 文案(開場、載入中、空結果、錯誤)、職業圖示和角色圖片的對照表 | 共用 | `theme/`(文案、對照表)、`public/theme/<主題>/`(圖片) | 新增 |
| 共用元件 | 按鈕、標籤、面板、底部拉起面板等跟品牌無關的元件 | 共用 | `components/ui/` | 新增 |
| 篩選 | 篩選列、網址參數 ↔ 篩選條件 | 篩出適合我的 | `app/_components/filters/` | 新增 |
| 地圖 | 地圖、點、合併數字、小卡;只在瀏覽器執行 | 逛地圖 | `app/_components/map/`、`app/page.tsx` | 新增 |
| 清單 | 表格(電腦)、卡片(手機)、搜尋、排序 | 逛地圖 | `app/_components/list/`、`app/list/page.tsx` | 新增 |
| 品牌詳細 | 詳細內容(面板和品牌頁共用)、品牌頁 SEO 資料 | 看品牌細節、去聯絡 | `app/_components/brand/`、`app/brands/[id]/page.tsx` | 新增 |
| 版面外框 | 頂欄(地圖／清單切換、資料更新日期)、手機底部分頁、頁尾(重看開場、OpenStreetMap 標示)、`/about` 免責聲明頁 | 共用 | `app/layout.tsx`、`app/_components/shell/`、`app/about/page.tsx` | 新增 |
| 開場與錯誤頁 | 第一次進站的系統提示、404 | 共用 | `app/_components/intro/`、`app/not-found.tsx` | 新增 |
| 爬蟲 | 讀品牌名單 → 抓 → 解析 → 整理 → 補公司資料 → 轉座標 → 合併上次資料 → 驗證 → 寫檔;本機手動跑,可以只抓指定品牌 | 共用(資料來源) | `crawler/` | 新增 |

## 資料流

```mermaid
flowchart LR
  S[品牌名單 crawler/sources.ts] --> C[爬蟲 crawler/]
  W[品牌官網] --> C
  G[政府公司登記資料] --> C
  N[Nominatim 地址轉座標] --> C
  K[(座標快取 data/geocode-cache.json)] --> C
  P[(上次的 data/brands.json)] --> C
  C --> D[(data/brands.json)]
  D --> L[資料入口 lib/data 打包時讀]
  L --> PG[頁面:地圖、清單、品牌頁]
  U[網址參數 篩選、開著的品牌] --> PG
```

爬蟲讀上次的資料檔和座標快取,寫出新的一份;網站只讀不寫。使用者的篩選和開著的品牌只存在網址上。

## 共用接口

```ts
// lib/brands/types.ts:型別由 zod schema 推出,爬蟲和網站共用
type IndustryId = 'drink' | 'fried' | 'fastFood' | 'convenience' | 'eggCake'
  | 'duckHead' | 'fruit' | 'breakfast' | 'coffee' | 'laundry';
type MoneyTier = 'severance' | 'savings' | 'pension' | 'richDad' | 'secret';

type Money = {
  raw: string;               // 官網原文,例如「總投資 80 萬起」「洽詢」
  min: number | null;        // 單位:新台幣元;null = 未公開
  max: number | null;        // 「起」只有 min
  period: 'once' | 'monthly';
  source: { kind: 'official' | 'platform'; name: string; url: string; fetchedAt: string };   // 這筆費用從哪一頁讀到(版本 2;目前都是官網)
};

type BrandLocation = {
  kind: 'hq';                // 之後加 'store'(W-001)
  address: string;
  city: string;              // 縣市,清單顯示用
  lat: number;
  lng: number;
};

type Brand = {
  id: string;
  name: string;
  industry: IndustryId;
  company: { name: string; taxId: string | null };
  franchiseUrl: string;      // 官網加盟專區,https
  locations: BrandLocation[];
  fees: Partial<Record<'franchiseFee' | 'deposit' | 'royalty' | 'fitout' | 'totalInvestment', Money>>;
  storeCount: { direct: number | null; franchise: number | null };
  areaPing: { min: number | null; max: number | null } | null;
  briefings: { date: string; place: string; url: string | null }[];   // date: ISO
  contacts: { phone: string | null; line: string | null; email: string | null; formUrl: string | null };
  source: { url: string; fetchedAt: string };                       // ISO
  freshness: { status: 'fresh' } | { status: 'stale'; since: string; reason: CrawlErrorCode };
  // 費用說明(版本 2):listed 有金額、contact 官網寫明要洽詢(text 是官網原文)、imageOnly 金額只在圖片或 PDF、notMentioned 官網沒提費用
  feeNote: { status: 'listed' | 'contact' | 'imageOnly' | 'notMentioned'; text: string | null; url: string };
};

type BrandsFile = { schemaVersion: 2; generatedAt: string; brands: Brand[] };

// 共用結果格式(跟 task-board 一致);爬蟲和網址解析用
type Result<T, C extends string> =
  | { status: 'ok'; value: T }
  | { status: 'error'; error: { code: C; message: string } };

// lib/brands/schema.ts:整份資料檔驗證(爬蟲寫檔前、網站打包時共用);錯誤訊息一個問題一行,寫出哪個品牌哪個欄位
// 例:- brands[2](id: pearl-lab).franchiseUrl:只收 https 網址
function parseBrandsFile(input: unknown): Result<BrandsFile, 'INVALID_BRANDS_FILE'>;

// lib/data/loadBrands.ts:打包時唯一的讀取入口;讀 BRANDS_FILE(沒設就讀 data/brands.json);檔案不見或格式不對直接丟錯,讓打包失敗(網站維持上一版)
function loadBrands(): BrandsFile;

// lib/brands/derive.ts:純計算
function moneyTierOf(brand: Brand): MoneyTier;
function matchesFilter(brand: Brand, filter: BrandFilter): boolean;
function sortBrands(brands: Brand[], sort: BrandSort): Brand[];
type BrandFilter = { industries: IndustryId[]; tiers: MoneyTier[]; query: string };
type BrandSort = 'totalInvestmentAsc' | 'franchiseFeeAsc' | 'storeCountDesc' | 'fetchedAtDesc';
// 排序:沒公開的排最後,同值依 id;門市數 = 直營 + 加盟

// lib/brands/format.ts:顯示格式
function formatMoney(money: Money | undefined): string;  // 「80–120 萬」「35 萬起」「最高 120 萬」「8,000 元」「每月 3,000 元」「未公開」
function formatCount(value: number | null): string;      // 「1,234」;null →「—」
function formatDate(iso: string): string;  // 台灣時間「2026-12-08」;不是日期丟 RangeError
function formatStoreCount(storeCount: Brand['storeCount']): string;  // 「直營 5／加盟 40」「加盟 18」;都沒有 →「—」
function formatArea(area: NonNullable<Brand['areaPing']>): string;   // 「10–20 坪」「10 坪起」「最高 20 坪」
function isMoneyDisclosed(money: Money | undefined): boolean;        // min 或 max 有值才算公開

// app/_components/fillCopy.ts:把文案裡的 {名稱} 換成值,找不到的名稱原樣留著
function fillCopy(template: string, values: Record<string, string | number>): string;
// lib/brands/derive.ts:資料裡出現過幾種職業(開場「偵測到可轉生的職業 N 種」)(T-010)
function countIndustries(brands: readonly Brand[]): number;
// app/_components/intro/:開場(T-010)
function readIntroSeen(): boolean;          // 值是 "1" 才算看過;讀不到當沒看過
function markIntroSeen(): void;             // 擋儲存時略過,下次還會出現
function clearIntroSeen(): void;
type IntroStatus = 'checking' | 'unseen' | 'showing' | 'dismissed';
type IntroEvent = 'seen' | 'unseen' | 'reveal' | 'dismiss';
function nextIntroStatus(status: IntroStatus, event: IntroEvent): IntroStatus;
function useIntro(): { status: IntroStatus; dismiss: () => void };   // 地圖頁 MapView 用;開場關掉前不開品牌面板

// app/_components/SearchParamsReader.tsx:把網址參數交給上層;外面包 <Suspense fallback={null}>,只包它不包畫面
function SearchParamsReader(props: { onRead: (search: string) => void }): null;

// app/_components/filters:網址 ↔ 篩選條件;讀不懂的參數忽略,不報錯
function filterFromSearchParams(params: URLSearchParams): BrandFilter;
function filterToSearchParams(filter: BrandFilter): URLSearchParams;
function toggleIndustry(filter: BrandFilter, id: IndustryId): BrandFilter;  // 結果依常數順序
function toggleTier(filter: BrandFilter, id: MoneyTier): BrandFilter;
function countActiveFilters(filter: BrandFilter): number;                    // 職業數加門檻數,搜尋字不算
function useFilterUrl(search: string): { filter: BrandFilter; updateFilter: (update: (current: BrandFilter) => BrandFilter) => void };

// app/_components/brand:詳細面板和網址上的 ?brand=<id>
function brandIdFrom(params: URLSearchParams, brands: Brand[]): string | null;  // 找不到就當沒開
function useBrandUrl(brands: Brand[], search: string): { brand: Brand | null; openBrand: (id: string) => void; closeBrand: () => void };
function telHref(phone: string): string;       // 「tel:0200000000」,# 和「轉」後的分機不放進號碼
function mailtoHref(email: string): string;

// crawler:每個品牌一個解析規則
type CrawlErrorCode = 'ROBOTS_DISALLOWED' | 'HTTP_BLOCKED' | 'HTTP_FAILED'
  | 'REDIRECTED_OFFSITE' | 'NOT_HTML' | 'TOO_LARGE' | 'TIMEOUT'
  | 'PARSE_FAILED' | 'GEOCODE_FAILED' | 'INVALID_RECORD';
type BrandSource = {
  id: string; name: string; industry: IndustryId; franchiseUrl: string;
  taxId: string | null;                          // 有就填;用來補政府公司資料
  hqOverride: { address: string; lat: number; lng: number } | null;  // 轉座標不準或被擋時手動填
  adapter: BrandAdapter;                        // T-006 加;T-005 的 crawler/sourceSchema.ts 還沒有
  feePages: { url: string; adapter: FeeAdapter }[];        // 同官網、寫金額或洽詢說明的另一頁(T-006 擴充二);名單可省略,預設 []
  feeHint: 'imageOnly' | 'notMentioned' | null;          // 人工確認過的費用狀態;名單可省略,預設 null
};
// 實作:crawler/sourceSchema.ts 的 brandSourceSchema(欄位規則取 brandSchema 同名欄位)、brandSourcesSchema(擋 id 和加盟頁網址重複)
// 解析規則只回官網上才有的欄位;id、名稱、產業、網址從 BrandSource 來
type MoneyValue = Omit<Money, 'source'>;     // 解析規則回不含來源的金額,爬蟲合併時統一補來源
type AdapterOutput = Pick<Brand, 'storeCount' | 'areaPing' | 'briefings' | 'contacts'> & {
  fees: Partial<Record<FeeKey, MoneyValue>>;
  hqAddress: string | null;
  companyName: string | null;
  feeNoteText?: string | null;               // 官網寫明費用要洽詢的原文
};
type AdapterContext = { fetchedAt: Date };   // 官網日期沒寫年份時用抓取日判斷今年或明年
type BrandAdapter = (html: string, context: AdapterContext) => Result<AdapterOutput, 'PARSE_FAILED'>;
// 費用頁的解析規則:只讀官網另一頁上的費用和洽詢原文(crawler/feePages/<品牌 id>.ts)
type FeeAdapter = (html: string, context: AdapterContext) => Result<{ fees: Partial<Record<FeeKey, MoneyValue>>; feeNoteText: string | null }, 'PARSE_FAILED'>;
// 實作(T-006):crawler/main.ts 進入點 → store.ts readPrevious(讀到版本 1 時換算成版本 2)→ run.ts runCrawl／crawlBrand(每個品牌的狀態;費用頁在 crawlFeePages)→ fees.ts mergeFees／computeFeeNote(費用合併、補來源、判斷費用說明)→ merge.ts mergeWithPrevious → store.ts writeBrandsFile(先整份驗證、寫暫存檔再改名)→ summary.ts formatSummary
// 抓網頁:fetchPage.ts createPoliteFetcher(robots.txt、同網站間隔、轉址限同網域、2 MB、30 秒);robots.ts、urls.ts isSameSite
// 連結檢查統一在 run.ts 用最後的頁面網址做(urls.ts filterLinks),解析規則只回原始 href
// 補資料:company.ts lookupCompany、createCompanyLookup(只用統編查政府資料、兩次間隔);geocode.ts normalizeAddress、createGeocoder(分欄查 Nominatim:有區名時 city=區、state=縣市;快取;連不上和查不到分開講)
// 命令列:args.ts parseArgs(--only 只收一個品牌 id)
```

網址:

- `/`:地圖;`/list`:清單;`/brands/<id>`:品牌頁(SEO);`/about`:關於與免責聲明
- 篩選參數:`?industry=drink,fried&tier=severance,savings&q=珍奶`
- 地圖和清單上開著的品牌:`?brand=<id>`(關掉就拿掉);面板裡有「在新頁開啟」連到 `/brands/<id>`

## 狀態

**爬蟲,每個品牌**:`pending → fetching → parsing → enriching → geocoding → done`;任何一步失敗 → `failed(code)`。實作:`crawlBrand` 依序執行這幾步,對外只回 `done`／`failed(code)`(`BrandOutcome.status`)。

- 每個品牌抓完先單獨驗證,不合格 → `failed(INVALID_RECORD)`。
- 解析規則跑完,官網上才有的欄位(費用、洽詢原文、門市數、坪數、說明會、聯絡方式、總部地址、公司名)全部是空的 → 當成解析失敗 `failed(PARSE_FAILED)`,不拿空資料覆蓋上次的。
- parsing 之後依序抓名單上的 `feePages`(同一套 robots、間隔、上限、轉址限同網域);某頁失敗不算品牌失敗,那頁負責的費用沿用上次資料裡 `source.url` 是那頁的那幾筆,摘要列在「費用頁失敗」。
- 費用合併:每個項目依頁的順序(加盟頁在前)取第一個有數字的,都沒有數字才取第一個有原文的;每筆補來源。
- 費用說明依序判斷:有任一項有數字 → `listed`;有洽詢原文 → `contact`;名單有標 → 照標;都沒有 → 沿用上次;上次也沒有,或上次是 `notMentioned` 但名單沒標 → 記 `notMentioned` 並在摘要列為「費用說明待確認」。
- `failed` 時:上次有這個品牌 → 用上次的資料,`freshness` 改 `stale`(已經是 `stale` 就保留原本的 `since`);上次沒有(包括第一次跑)→ 不放進資料檔。
- 只抓指定品牌時(`npm run crawl -- --only <id>`):名單上其他品牌照上次的資料原樣留著,`freshness` 不變。

**爬蟲,整次**:`running → validated → written`,或 `aborted`。

- 每個品牌各自判斷,不看整次失敗幾個:全部品牌都失敗(例如斷網)時,每個品牌都保留上次資料、標 `stale`,資料檔不會變空。

- 全部品牌跑完後整份再驗一次(防程式錯誤);驗證不過 → `aborted`,不寫檔,終端機顯示失敗。

**網站,開場**:`checking → unseen → showing → dismissed`;打包出來的頁面不含開場,畫面出現後才讀瀏覽器紀錄(`localStorage`,讀寫包錯誤處理,讀不到就當 `unseen`)。第一次來的人會先看到地圖,接著跳出提示;回訪者不會閃一下。實作(T-010):`useIntro` 等畫面畫完一格才讀紀錄、沒看過再等一格才顯示;只掛在地圖頁;開場關掉前不開品牌面板(從分享連結第一次進站時先看開場,使用者 2026-12-12 決定)。

**網站,篩選**:打包出來的頁面是「沒篩選」的完整清單;進到瀏覽器後讀網址參數再套用。

**網站,地圖**:`loading → ready`,或 `failed`(顯示「先用清單看看?」)。實作:「載入中」只看地圖程式載好沒(`next/dynamic` 的 `loading`),不等圖磚,網路慢時點先出來;圖磚狀態 `app/_components/map/mapStatus.ts` `nextMapStatus` 只決定要不要顯示失敗——第一張圖磚載入成功就算 `ready`;畫面上這一輪圖磚全部結束、一張都沒成功才算 `failed`;之後不再變(T-008)。

## 資料結構

新增:

- `data/brands.json`:`BrandsFile`,正式資料。`schemaVersion` 從 1 開始,T-006 擴充二升到 2(費用來源、費用說明);格式改時在同一個改動裡改 schema、爬蟲和資料檔,爬蟲讀到舊版會自動換算(`crawler/store.ts`)。
- `data/fixtures/brands.sample.json`:範例資料(虛構品牌,含極端值),開發和 e2e 用。
- `data/geocode-cache.json`:`{ [地址]: { lat, lng, at } }`,地址沒變就不重查。
- `crawler/sources.ts`:品牌名單,一個品牌一筆 `BrandSource`。

## 擴充點

| 擴充點 | 為了哪張許願卡 | 現在怎麼做 | 之後怎麼換 |
|---|---|---|---|
| 品牌地點是清單 | W-001 門市分布地圖 | 只有一筆 `kind: 'hq'` | 加 `kind: 'store'`,地圖依 kind 顯示 |
| 主題素材集中 | W-004 換主題風格 | `theme/default/` 一套,頁面只透過 `theme/index.ts` 拿文案和圖片 | 加 `theme/<新主題>/`,再加切換 |
| 品牌資料只有一個讀取入口 | W-005 品牌方自己填資料、回報錯誤 | `lib/data` 打包時讀 JSON | 品牌方資料先合併進資料檔,或 `lib/data` 改從 Supabase 讀;頁面不用改 |
| 費用來源保留「平台」 | 之後收加盟媒合平台的金額(T-006 擴充二) | 每筆費用的 `source.kind` 目前都是 `official` | 取得平台授權後,名單加平台頁和解析規則,`source.kind: 'platform'`、`name` 寫平台名;畫面的「來源:{name}」不用改 |

## 效能

- 資料量:約 100 個品牌,資料檔預估 300 KB 以內;一年內不超過 200 個品牌。
- 目標:手機 4G 清單頁 3 秒內看到品牌;地圖頁 4 秒內看到點;篩選後 100 毫秒內更新。
- 對策:
  - 品牌資料在打包時放進頁面,不另外下載。
  - 地圖程式只在地圖頁載入;清單頁不載入。
  - 篩選、排序是 200 筆以內的純計算,不需要快取。
- 地圖底圖用 OpenStreetMap 官方圖磚,流量變大時官方會限制;流量變大時改用有免費額度的圖磚服務(見決策紀錄)。
- 靜態輸出不能用 Next 的圖片自動壓縮,設定 `images.unoptimized`;圖片在放進 `public/` 前先壓好。

## 常數與設定

- `lib/brands/constants.ts`:18 種產業 `INDUSTRIES`(id、產業名)、5 級資金門檻 `MONEY_TIERS`(id、門檻金額)、費用項目 `FEE_KEYS`、排序 `BRAND_SORTS`、爬蟲錯誤代碼 `CRAWL_ERROR_CODES`(品牌的 stale 原因用到,所以放品牌領域)、金額顯示文字 `MONEY_TEXT`。職業名、門檻名稱、圖示和顏色是給人看的,放主題素材 `theme/`(換主題時一起換)。
- `crawler/config.ts`:抓取間隔 `FETCH_DELAY_MS`(預設 10000,網站要求更長就照它)、`GEOCODE_DELAY_MS`(1100)、`USER_AGENT`(寫網站名稱和專案網址)、`MAX_RESPONSE_BYTES`(2 MB)、`FETCH_TIMEOUT_MS`(30000)、`ALLOWED_LINK_HOSTS`(官網以外允許的連結網域,v1 只有 LINE 官方網域)。
- `theme/default/copy.ts`:所有給人看的梗文案和錯誤文字。
- 設計 token:`app/globals.css`(Tailwind 4 的 `@theme`);用法見 `docs/design.md`,範例頁 `/design`。

## 出錯的情況

| 情況 | 怎麼處理 |
|---|---|
| 某品牌官網改版、解析失敗 | 那個品牌用上次資料、標 `stale`;跑完的摘要列出來 |
| robots.txt 不允許、回 403、要驗證碼 | 不抓、不繞過;標 `ROBOTS_DISALLOWED`／`HTTP_BLOCKED` |
| 某品牌資料不合格 | 那個品牌照「解析失敗」處理(`INVALID_RECORD`),其他品牌照常 |
| 全部或大部分品牌都失敗(例如斷網) | 每個品牌各自保留上次資料、標 `stale`;資料檔不會變空 |
| 官網抓得到,但解析出來的欄位全部是空的 | 當成解析失敗(`PARSE_FAILED`),保留上次資料、標 `stale` |
| 整份驗證不過 | 不寫檔,終端機顯示失敗和哪一筆哪個欄位 |
| 品牌從名單移除 | 下次跑就從資料檔拿掉 |
| 第一次跑、沒有上一版 | 只放成功的品牌 |
| 官網轉址到別的網域 | 不收這次內容,標 `REDIRECTED_OFFSITE`,照品牌失敗處理 |
| 回應不是網頁、超過 2 MB、30 秒沒回應 | 中途放棄,標 `NOT_HTML`／`TOO_LARGE`／`TIMEOUT`,照品牌失敗處理 |
| 抓到的連結不在允許的網域 | 那個連結欄位留空,其他欄位照常;摘要列出被丟掉的連結 |
| 地址轉座標失敗或不準 | 品牌名單有 `hqOverride` 就用手動座標;沒有就標 `GEOCODE_FAILED`,照品牌失敗處理 |
| 政府公司資料查不到 | 不算失敗,`taxId` 留 `null`,總部地址用官網的 |
| 資料檔不見或格式壞掉(打包時) | `loadBrands` 丟錯,打包失敗,網站維持上一版 |
| 網址參數亂填 | 不認得的值忽略,當成沒篩選 |
| 網址 `?brand=` 指到不存在的品牌 | 不開面板 |
| 地圖圖磚載不到 | 地圖顯示錯誤文案和「改看清單」 |

## 可存取性

- 地圖只用滑鼠或觸控很難操作,清單頁就是同一份資料的替代方式;地圖頁放一個「改看清單」連結。
- 面板打開時焦點移到面板標題,Esc 關閉後焦點回到原本點的地方。
- 篩選用真的按鈕(有選取狀態),鍵盤可以操作。

## 安全

- 沒有伺服器、沒有資料庫、前端不放金鑰;v1 的爬蟲不需要任何金鑰(政府資料和 Nominatim 不用金鑰,Cloudflare 用 Git 連動部署)。
- 爬來的文字只當純文字顯示,不用 `dangerouslySetInnerHTML`。
- 網址欄位(`franchiseUrl`、`formUrl`、`line`、說明會網址、來源網址)驗證只收 `https:`,擋掉 `javascript:` 這類;電話和 email 存成純文字,`tel:`、`mailto:` 由畫面自己組。
- 地圖、Nominatim 結果都標示「© OpenStreetMap 貢獻者」(版面外框的頁尾和地圖右下角)。
- 爬蟲照網站規則:讀 robots.txt、照規定的間隔、User-Agent 寫明網站。

爬蟲防護(不讓詐騙連結或惡意內容進到網站):

- 只抓品牌名單上的網址,不順著頁面上的連結往外爬。
- 只讀網頁文字:不執行網頁上的程式、不下載檔案;只收網頁格式,單頁上限 2 MB、逾時 30 秒。
- 轉址:跟著轉之後,最後的網域要跟名單上的官網同網域,不是就不收。
- 連結欄位(加盟表單、LINE、說明會網址):網域必須是官網同網域或 `ALLOWED_LINK_HOSTS`,其他一律丟掉。
- 新品牌加進名單前,由人先打開官網看過一次(品牌名單調查單做第一批)。
- 每次跑完的摘要列出「新出現或改變的網址」,人工掃過。

套件與 CI 防護:

- 用 lock 檔鎖定套件版本,CI 用 `npm ci` 安裝。
- 開 Dependabot:每週檢查套件和 CI 外掛的已知漏洞並自動開 PR。
- CI 用到的外掛(GitHub Actions)鎖定到特定版本的雜湊值,不用會自己變的標籤。

## 紀錄與追查

- 爬蟲每次跑完在終端機印摘要:每個品牌的結果、錯誤代碼、哪些是 `stale`、資料有變化的品牌、新出現或改變的網址、被丟掉的連結。
- 跑完的資料檔照一般分支流程送出:開分支、commit、PR 到 dev;品牌資料的實際變化看 PR 差異。
- 分支流程:功能分支 → dev(PR)→ 不定期 dev → main(PR)。main 有保護:只能透過 PR、檢查 `check` 要通過、不能強制推送或刪除。Cloudflare 正式站只部署 main,dev 有預覽網址。

## 相容與上線順序

- 資料檔有 `schemaVersion`;格式改時,同一個改動裡改 schema、爬蟲和資料檔。
- 網址 `/brands/<id>` 不改;品牌下架時頁面不產生,舊網址顯示 404。

## 測試分層

- 單元測試(Vitest):資金門檻、篩選、排序、網址 ↔ 篩選條件、金額原文整理、轉址和連結網域檢查、大小和逾時上限、每個品牌的解析規則(用存下來的最小片段,不存整頁)、合併上次資料和 `stale` 規則、整份驗證。
- e2e(Playwright,用 `BRANDS_FILE` 指到範例資料檔打包,跑打包後的靜態檔,不 mock):地圖 → 篩選 → 小卡 → 面板 → 官網連結;清單排序和搜尋;品牌頁的標題和描述;開場只出現一次;手機尺寸走一遍。

## 要先試做

| 要驗證什麼 | 怎麼試 | 試不成功的備案 | 由哪張單先做 | 結果 |
|---|---|---|---|---|
| Leaflet 和點合併在 Next 靜態輸出能正常打包、只在瀏覽器載入 | 骨架裡放一張有 3 個點的地圖,`next build` 後用打包結果開 | 改用 MapLibre GL | 建骨架 | 成功(T-001:react-leaflet 5 + react-leaflet-cluster 4.1.3,`next/dynamic` 關掉伺服器端產生;打包後 3 點合併、點了展開,主控台沒錯誤) |
| 30 個品牌裡夠多官網允許爬、費用寫得夠清楚,而且從本機抓得到 | 調查 40 個候選品牌,逐一記 robots.txt、欄位齊不齊;本機跑一次試抓 | 同產業換品牌;真的不夠就先少於 30 個上線 | 品牌名單調查 | 部分成功(T-005:40 個候選入選 26 個,水果類 0 個;5 個因 robots.txt 連不上或網站憑證錯誤不收;多數加盟頁沒寫費用。見 `docs/brand-survey.md`) |
| 台灣地址用 Nominatim 轉出來的座標夠準、政府資料查得到 | 本機跑一次,查 5 筆地址和 3 個統編,座標跟實際地址比對 | 座標改用品牌名單的 `hqOverride` 手動填 | 爬蟲 | 成功(T-006,2026-12-10:政府公司登記 API 5 個統編都查到公司名和地址;Nominatim 直接丟完整地址 5 筆都查不到,改成分欄查詢——`street` 填「門牌 路名」、段數寫中文數字(「2段」→「二段」)、去掉里和樓層、`city` 填縣市——5 筆都對到門牌;查不到門牌時退一步只查路名) |

## 工作拆分

| 單 | 做技術設計裡的哪部分 | 依賴 |
|---|---|---|
| T-001 建骨架 | Next 靜態輸出(`images.unoptimized`)、TypeScript、ESLint(含引用邊界)、Vitest、Playwright、CI(`npm ci`、外掛鎖雜湊值)、Dependabot、Cloudflare Pages 部署、公開 GitHub repo;試做地圖 | — |
| T-002 設計規範 | design token、共用元件、設計範例頁、`theme/` 結構、Gemini 生成職業圖示、介面裝飾、門檻圖示、開場角色圖和 logo | 建骨架 |
| T-003 品牌資料格式 | `lib/brands/`、`lib/data/`(含 `BRANDS_FILE`)、範例資料檔 | 建骨架 |
| T-004 版面外框 | 頂欄、手機底部分頁、頁尾(重看開場、OpenStreetMap 標示)、`/about` | 設計規範、品牌資料格式 |
| T-005 品牌名單調查 | 40 個候選品牌的可行性(含本機試抓、人工打開官網確認),定第一版名單寫進 `crawler/sources.ts` | 品牌資料格式 |
| T-006 爬蟲 | `crawler/`(含爬蟲防護、本機手動跑、只抓指定品牌);試做 Nominatim | 品牌資料格式、品牌名單調查 |
| T-007 清單頁、共用篩選、詳細面板 | 篩選模組、清單模組(含手機)、品牌詳細內容和 `?brand=` 開關面板 | 版面外框 |
| T-008 地圖頁 | 地圖模組(含手機底部面板;小卡開面板沿用上一張) | 清單頁、共用篩選、詳細面板 |
| T-009 品牌頁(SEO) | `/brands/<id>`、標題、描述、分享預覽;面板加「在新頁開啟」連到 `/brands/<id>` | 清單頁、共用篩選、詳細面板 |
| T-010 開場、梗文案、錯誤頁 | 開場、404、載入和錯誤文案接上 `theme/` | 版面外框 |

建骨架做完後跑 `/onboard`。畫面單一律排在設計規範之後。

## 決策紀錄

- 2026-12-10:網站用 Next 靜態輸出。不採用:Nuxt(使用者熟,但跟看板專案分成兩套寫法)、Vue 3 + Vite(單頁,SEO 弱)。重新考慮的時機:需要伺服器功能(例如即時回報)時。
- 2026-12-10:爬蟲用 TypeScript,放同一個專案。不採用:Python(資料格式要兩種語言各寫一份)。重新考慮的時機:需要執行網頁程式才看得到內容的品牌變多時。
- 2026-12-10:網站放 Cloudflare Pages。不採用:GitHub Pages(流量有建議上限)。重新考慮的時機:Cloudflare 免費方案條件改變時。
- 2026-12-10:資料檔存進程式碼庫。不採用:部署時重爬(爬失敗就沒有上一版可用)。重新考慮的時機:資料檔超過 5 MB 時。
- 2026-12-10:套件:Next、React、TypeScript、Leaflet、react-leaflet、點合併套件、zod、htmlparser2、Vitest、Playwright、ESLint。cheerio 延到 T-006 才裝(T-001 時它底下的 css-what 有 3 個中度漏洞,修好的版本不相容)。
- 2026-12-10:每個品牌產生一頁 `/brands/<id>` 做 SEO;地圖和清單上用 `?brand=<id>` 開面板。
- 2026-12-10:第一張單是建骨架,第二張是設計規範,畫面單都排在設計規範之後(設計規範要有能跑的專案才做得出範例頁)。
- 2026-12-10:爬蟲每次跑完一律 commit。不採用:有變化才 commit(抓取時間每次都變;60 天沒活動排程會被停用)。(已被下方「爬蟲改成本機手動跑」取代)
- 2026-12-10:地圖底圖先用 OpenStreetMap 官方圖磚。重新考慮的時機:流量變大或收到官方限制時,改用有免費額度的圖磚服務。
- 2026-12-10:加爬蟲防護(只抓名單網址、只讀文字、轉址和連結限同網域、大小與逾時上限、新網址列進摘要)和套件防護(鎖版本、Dependabot、外掛鎖雜湊值)。不採用:Google 安全瀏覽檢查(要申請金鑰,放許願池 W-006)。重新考慮的時機:品牌數量多到人工掃不完網址時。
- 2026-12-10:試做地圖成功(T-001)。點合併用 `react-leaflet-cluster`,要自己引入它的兩個樣式檔;點的圖示用 `L.divIcon`,不用 Leaflet 預設圖檔(打包後路徑會跑掉)。不採用:MapLibre GL 備案。重新考慮的時機:點數超過 2000 或要做向量圖磚時。
- 2026-12-10:改分支流程:功能分支合回 dev,不定期把 dev 合回 main 才部署正式站;main 開保護(只能 PR、檢查要過、不能強推或刪除)。爬蟲改成開 PR 到 dev、檢查通過自動合併。不採用:爬蟲直接推 main(main 已有保護)。代價:爬蟲資料要等 dev 合回 main 才會上正式站。重新考慮的時機:整個專案做完後再調整分支流程。(爬蟲自動開 PR 的部分已被下方「爬蟲改成本機手動跑」取代)
- 2026-12-10:爬蟲產生正式資料前,`data/brands.json` 先放 0 個品牌的空清單,正式打包照常成功;e2e 用 `BRANDS_FILE` 指到範例檔。由首頁在打包時呼叫一次 `loadBrands()` 觸發驗證。不採用:正式打包也用範例檔(預覽站會出現虛構品牌)、在 `next.config.ts` 驗證(頁面之後還會再讀一次)。重新考慮的時機:T-006 第一次產生正式資料後,空清單就被取代。
- 2026-12-10:金額顯示格式:1 萬以上用「萬」、最多一位小數;不到 1 萬顯示元加千分位;只有上限寫「最高」;有金額的月付前面加「每月」,沒金額一律「未公開」。格式驗證另外擋品牌 id 重複、金額最小值大於最大值、統編不是 8 碼、沒有地點、不認得的欄位(T-003)。
- 2026-12-10:樣式用 Tailwind 4(`tailwindcss`、`@tailwindcss/postcss`),token 寫在 `app/globals.css`。不採用:CSS Modules 加 CSS 變數(每個元件多一個樣式檔,跟看板專案寫法不一致)。重新考慮的時機:要做多套主題切換(W-004)時,看 token 分層夠不夠用。
- 2026-12-10:素材改用 Gemini 生成(透明底 PNG),工程切圖、縮尺寸、轉 WebP;頁面只從 `theme/index.ts` 拿文案和圖片(lint 擋直接引用 `theme/default`)。不採用:SpriteCook(免費額度只夠一輪、不夠重畫)。重新考慮的時機:要大量重畫或做動畫素材時。
- 2026-12-10:職業名、資金門檻名稱放主題素材(`theme/default/assets.ts`),`lib/brands/constants.ts` 只放 id 和門檻金額;`IndustryId`、`MoneyTier` 和 id 清單從常數檔拿,主題層只轉手(T-002 合併時把 T-003 常數檔裡的職業名、門檻名稱、圖示 key 拿掉)。不採用:名稱放常數檔(換主題時名稱換不掉)。
- 2026-12-10:爬蟲改成本機手動跑:加新品牌時只抓新的(`--only <id>`),想更新時再全部重抓;跑完的資料照一般分支流程開 PR 到 dev。拿掉每週排程、爬蟲自動開 PR 和自動合併、`stale` 超過 60 天拿掉的規則;品牌名單調查改成只從本機試抓。原因:資料不需要每週更新,要的是能一直加品牌;排程每次重抓全部品牌,品牌越多越浪費。不採用:GitHub 上按鈕手動跑(主機在國外,有些台灣官網會擋)、維持每週排程。代價:網站上的資料只會在手動跑之後更新;`stale` 品牌會一直顯示到下次抓成功。重新考慮的時機:要讓品牌方或別人也能觸發更新時。
- 2026-12-10:品牌名單先不含 `adapter`(T-006 寫解析規則時加),驗證直接取品牌資料格式的同名欄位規則。第一版 26 個品牌、水果類空著:找不到有官網加盟頁的水果切盤／水果攤品牌;每類最多 4 個讓各類平均。重新考慮的時機:找到水果類品牌,或要讓單一產業多於 4 個時。
- 2026-12-10:拿掉「這次抓的品牌失敗超過一半就整次不寫檔」,改成每個品牌各自判斷:抓失敗或抓回來是空的就保留上次資料、標 `stale`(使用者 T-006 決定)。原因:逐品牌保留已經能讓斷網時資料檔不變空,一半門檻只會多一種「整次沒跑」的情況。不採用:保留一半門檻(斷網那天整份不更新,跟逐品牌保留的結果一樣,但多一條規則要記)。代價:斷網那天跑完,所有品牌都會被標過時,要等下次跑成功才回到最新。重新考慮的時機:改成排程自動跑、沒人看結果時。
- 2026-12-10:解析網頁改用 `htmlparser2` + `domutils`,不裝 cheerio(T-006 查:cheerio 最新版 1.2.0 底下仍是有漏洞的 css-what 6.2.2,`npm audit` 會失敗;`htmlparser2`、`domutils` 0 個漏洞,也是 cheerio 底層用的解析器)。不採用:裝 cheerio 再強制換 css-what 8.1.0(中間那層 css-select 沒跟新版一起測過)、不用套件只用文字比對(官網排版一變就抓錯,連結也難準確取出)。代價:找標籤、取文字的小工具要自己寫在 `crawler/`。重新考慮的時機:cheerio 出了不帶漏洞的版本時。
- 2026-12-11:品牌擴充到網站上至少 100 個、產業增加到 18 種、每類最多 10 個(使用者決定,在 T-006 一起做;同日再放寬成 80 個);沒有統編的品牌查政府公司登記補統編,官網或登記對得上、使用者核對過才寫進名單。不採用:另開一張單做擴充(使用者要一起做)。代價:T-006 變大,新產業要同時改 `lib/brands/constants.ts`、主題素材和設計 token。
- 2026-12-11:網址參數改由 `SearchParamsReader` 讀了交給上層,`useFilterUrl`、`useBrandUrl` 改吃 `search` 參數;`Suspense` 只包這個讀網址的小元件,不包清單畫面(T-006 查 CI 失敗時發現:原本讀到網址時整塊清單被拆掉重建,慢的機器在那幾十毫秒內量尺寸會量到 0,使用者已經開始捲也會被重設)。不採用:維持整塊重建只讓測試等重建完(重建還在)、讀到網址前不顯示清單(關掉 JavaScript 看不到清單)。代價:多一個讀網址的小元件,用網址狀態的頁面要照 `ListView.tsx` 的寫法接。重新考慮的時機:Next 提供不用 `Suspense` 就能讀網址的方式時。
- 2026-12-11:地圖頁手機點地圖上的點直接拉起詳細面板,一打開就是 85% 高(跟清單頁一樣),面板底邊停在底部分頁上方(`BottomSheet` 的 `bottomInset`、`BrandPanel` 的 `sheetBottomInset`,只有地圖頁傳);電腦版先開小卡再按「查看職業詳情」(T-008,使用者決定)。不採用:手機也先開小卡(窄畫面蓋住大半地圖、多按一次)、先拉起四成(要多按把手才看得到全部)。重新考慮的時機:清單頁也要讓分頁一直看得到時,清單頁一起傳。
- 2026-12-11:合併點用自己的圖示(`app/_components/map/mapIcons.ts`、`map.css`),不引入點合併套件的 `MarkerCluster.Default.css`(只引入 `MarkerCluster.css` 的動畫);數字 ≥ 10 戴皇冠(T-008)。不採用:只有畫面上最大的那一個戴皇冠(要在每次縮放後比較全部合併點再重畫)。重新考慮的時機:兩個大群組並排、皇冠太多時。
- 2026-12-11:「手機 4G 打開地圖頁 4 秒內看到點」用接近 DevTools「Slow 4G」的條件量(下載 1.6 Mbps、延遲 150 毫秒、圖磚攔截),本機靜態伺服器 `scripts/serve-static.mjs` 跟正式站一樣用 gzip 回傳文字檔(T-008:實測約 2 秒)。不採用:「Fast 4G」條件(量不出差的網路)、不壓縮(下載量是正式站的三倍多,量到的不是實際情況)、去抓真的圖磚(結果跟著 OpenStreetMap 當下的速度變)。
