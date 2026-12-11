# T-006 審查紀錄

## 2026-12-10 plan 審查
審的版本:plan(當時還沒有程式)

### plan-reviewer
結論:修正後可做。流程、失敗規則、驗收條件的對照都完整,不過載入程式的版本檢查在舊版 Node 上根本跑不到,有幾條測試照現在寫的做不出來,地址正規化和公司名查詢的規格前後對不上,要先補齊。

超出範圍
- 作法第 19 步:`--only` 可以給多個 id(逗號分隔、可重複給參數)。單和技術設計都只寫 `--only <品牌 id>`。收斂做法:改成只收一個 id。

🔴 必修
- 載入程式的版本檢查在 Node 20 跑不到(靜態 import `registerHooks` 在連結階段就失敗),ERR-14 一定失敗。改成先檢查版本,再動態 `await import("node:module")`。
- 第 1 步驗證指令用 `--help`,跟第 19 步「不認得的參數報錯」打架。改用 `--only nope`。
- `adapter` 改必填後,`tests/unit/crawler-sources.test.ts` 的 `valid`(第 6-13 行)、ERR-02(第 50-52 行)、ERR-05(第 65 行)會壞;要補 `adapter`,ERR-05 拆成「adapter 不是函式」和「真的不認得的欄位」。
- 讀寫檔測試:`tests/` 不能 import `node:fs`,`mkdtempSync` 用不了;修改檔案沒列 `tests/unit/crawler-store.test.ts`;ERR-12 改用既有 `tests/fixtures/brands/not-json.json`;STATE-06 改用 `os.tmpdir()` 下的隨機檔名,先寫合格檔再寫壞檔,讀回比對。
- `normalizeAddress` 沒回「區」,退一步查詢用不了;`city` 在用手動座標時從哪來沒寫;回 `null` 時怎麼辦沒寫。
- 公司名查詢:plan 寫完全相同、實作清單寫 like,而且試做沒驗過用公司名查。
- 測試判斷:ERR-03 要量 `Host` 標頭並拆「上次有／沒有」兩案;ACT-03 要排除 `generatedAt`;ERR-01 拆有 `Content-Length` 和分段傳輸兩案;ACT-01 日期用 `formatDate`(台灣時間)比。

🟡 建議
- 斷網時 robots.txt 連不上會被標成 `ROBOTS_DISALLOWED`,像被網站禁止;改成 5xx → `ROBOTS_DISALLOWED`,連線或憑證錯誤 → `HTTP_FAILED`,ERR-09 加「連不上」案例。
- 型別 import 少寫 `type` 只有實跑才壞;`crawler/**`、`lib/brands/**` 加 lint `@typescript-eslint/consistent-type-imports`。
- Node 22.15～22.17 型別剝除預設沒開;下限改 22.18。
- 地址開頭有郵遞區號或「臺灣」會對不到;先去掉,UNIT-08 加案例。
- 26 個解析規則各自呼叫連結檢查,漏一個就有外站連結進資料。

⚪ 可略:`NO_COMPONENTS` 訊息字面不對;套件放 dependencies 或 devDependencies 都可;ACT-03 註記在 TS 用 `//`;驗證沒過時座標快取寫不寫沒寫明;robots 有本站專屬群組就只用它。

需要決定
- 解析規則偏離技術設計:① 解析規則只回原始網址,連結檢查統一在 `run.ts` 做(建議)② 照 plan 每個規則自己檢查。
- 沒統編用公司名查政府資料:① 只用統編,沒統編用官網地址,實跑後再補(建議)② 公司名完全相同才收,先試查 3 個。
- `--only` 多個品牌:① 照單只收一個(建議)② 保留逗號分隔。

驗收條件對照:AC-1～AC-10 都有對到作法和測試(AC-3 實際斷網的代碼見 🟡 第一項)。

### 處理
- 🔴 全部採納,改在 plan 作法 1、12、14、15、18、19 和 STATE-06、ERR-01、ERR-03、ERR-12、ERR-13、ERR-14、ACT-01、ACT-03。
- 🟡 全部採納:robots 連不上改 `HTTP_FAILED`(作法 8、ERR-09);型別 import lint(作法 3、ERR-17);Node 下限 22.18;地址開頭郵遞區號和臺灣(作法 14、UNIT-08);連結檢查集中(作法 6、15)。
- ⚪ 採納:robots 專屬群組、`// 弄壞驗證`、驗證不過座標快取照寫;其他不改(套件放 dependencies 照既有寫法;`NO_COMPONENTS` 訊息不動既有字面)。
- 三個決定:使用者 2026-12-10 照建議(連結檢查集中、只用統編查、`--only` 只收一個)。

## 2026-12-11 改動審查
審的版本:tree:db7c1ab19d4caf930105ef87e109a74bb0cb15a9

### diff-blind-reviewer
結論:12 條需求的程式都找得到。有一處結果不對:地址拆欄位時把部分行政區切錯,已經讓一個品牌在地圖上的座標偏了十幾公里。另外,分支上帶著一筆跟這張單無關的刪檔。

🔴 必修
- [現在] 不符:需求 5、9(地址轉座標、台灣座標要夠準)。行政區名稱第二個字是「鎮／市／鄉」時會切錯,例如前鎮區、新市區、平鎮區。實際用 Node 22 跑過:輸入「臺南市新市區中正路22號2樓」,拆出來是行政區「新市」、路名「區中正路」;查不到門牌後改查「區中正路, 新市, 臺南市」,對到的是玉井區的中正路。資料檔裡品牌 `sinlisiang` 存的座標是 23.1206, 120.4579,落在玉井;新市區實際約在 23.08, 120.29,差十幾公里(玉井和新市的位置是我依地理常識比對的,沒有實際打 Nominatim,算推測)。同樣切錯的還有 `yilexilaundry`(前鎮區),它的座標剛好還算接近。證據:`crawler/geocode.ts:12`。建議:把 `ADDRESS_PATTERN` 裡的 `(\\S{1,3}?[區鄉鎮市])?` 改成 `(\\S{1,3}?區|\\S{1,3}?[鄉鎮市])?`(先找「區」);改完刪掉 `data/geocode-cache.json` 裡這兩個地址,再用 `--only sinlisiang`、`--only yilexilaundry` 重抓。也建議在 `tests/unit/crawler-geocode.test.ts` 補一筆「高雄市前鎮區…」的測試。

🟡 建議
- [送出前] 不符:需求 1 的「整理金額」。官網常見寫法「50萬元～80萬元」(每個數字後面都有「元」)會被當成看不懂,最小值和最大值都是空的。「30000～5萬」會變成最小 3 億、最大 5 萬。這兩組都實際跑過。目前資料檔裡沒有品牌踩到。證據:`crawler/money.ts:6`、`crawler/money.ts:27-28`。建議:`normalize()` 先把「萬元」換成「萬」、把「元」拿掉;`hasWan` 改成「只有第一個數字沒寫單位,而且兩數之間只有分隔符號」時才把「萬」套到第一個數字。

需要你決定
- 分支上有刪掉 `tickets.base`、`wishes.base`、`wishes/W-001.md`～`W-006.md`(還有 `tickets/`)的改動,來自 commit 268a04a「單和許願卡搬到 my-tickets」,不是這張單的需求:① 保留,跟這張單一起進 dev(建議,看起來是刻意搬家) ② 拿掉,另外送。
- `docs/product.md` 這次改成「18 種轉生職業(芭樂以外)各至少一個品牌」,但實跑後東山鴨頭在網站上是 0 個(兩個品牌的加盟頁都沒寫公司名,文件有寫原因)。這張單的驗收條件只要求新的 8 種產業各至少 1 個,所以不算這張單沒做到:① 先照現況送,文件目標留給之後補(建議) ② 這張單內補東山鴨頭的品牌,或手動補公司名。

高風險改動(對得上需求,但請人工再看):共用的品牌常數 `lib/brands/constants.ts`(產業從 10 種變 18 種,畫面和資料格式驗證都會用到)、全站顏色設定 `app/globals.css` 和 `app/design/_components/tokens.ts`、lint 規則 `eslint.config.mjs`、新加的套件 htmlparser2／domutils。另外,`crawler/fetchPage.ts`、`crawler/company.ts`、`crawler/geocode.ts` 會打外部網站和政府、Nominatim 的服務。

已查證:逐條對過需求 1～8、10、11;程式順序、robots.txt、間隔、轉址和連結限同網域、2 MB、30 秒、失敗保留上次、從名單拿掉就刪、`--only`、摘要五段都有程式也有測試;179 個品牌各有解析規則、片段檔和測試;資料檔 109 個品牌,最多的一類 22 個;新的 8 種產業各至少 1 個;全部單元測試實跑通過;解析規則只抽看 barista。沒辦法從程式判斷的:需求 7 的開 PR、需求 10 的人工打開官網確認、需求 12 的統編由使用者核對過。

### diff-convention-reviewer
結論:有幾處沒照專案慣例寫,沒有踩到已知的坑,也沒有資安漏洞。主要問題是解析規則之間有重複的小工具、幾處寫死的設定,還有 plan 沒列到的改動。

🟡 建議(不照慣例,但不會壞)
- [送出前] 好幾個解析規則各自寫了一份「按行取標籤後的值」和「整理地址」的小工具:`compactAddress` 在 cityburger、eje、mehercafe、yglohas 四份完全一樣;`lineValue` 在 blackball、charmyfood 兩份一樣,mej、truewin2018、longhoramen 是變形版;`free()` 在 chaorui、mej 兩份一樣。建議搬到 `crawler/html.ts`(`lineValueOf`)和 `crawler/money.ts`。
- [送出前] 全形數字轉半形寫了兩份:`crawler/money.ts:11`、`crawler/geocode.ts:23`。建議 `money.ts` export `toHalfWidthDigits`。
- [送出前] 「同一個來源兩次請求至少隔 N 毫秒」寫了三份,位置不一致:`fetchPage.ts:175`、`main.ts:18` 的 `politeCompanyLookup`、`geocode.ts:49`。建議至少把 `politeCompanyLookup` 搬進 `company.ts` 做成 `createCompanyLookup`。
- [送出前] `crawler/run.ts:10` 的 `BrandStep` 宣告卻沒用到;建議失敗結果帶 `step`,不用就刪掉。
- [送出前] 查座標的請求沒有逾時:`crawler/geocode.ts:54` 沒帶 `signal`;建議加 `AbortSignal.timeout(FETCH_TIMEOUT_MS)`。
- [送出前] 錯誤被吞掉:`geocode.ts:62`、`company.ts:28` 都是 `catch { return null; }`,連不上 Nominatim 跟查不到地址摘要都顯示「查不到座標」。建議 `search` 回 Result 帶原因;`company.ts` 維持回 null 但加註解。
- [送出前] 座標快取的型別和格式驗證各寫一份(`geocode.ts:7`、`store.ts:14`);建議型別由 zod 推出。
- [送出前] `crawler/main.ts:51` 寫死「間隔至少 10 秒」;建議用 `FETCH_DELAY_MS / 1000`。

⚪ 可略:`merge.ts:13` 的 `only` 沒用到;`geocode.ts:90` 用 `new Date()`;`store.ts:53` 快取壞掉直接回空;`sources.ts` 363 行(名單,可接受);幾個檔 import 順序不一致。

碰到 plan 影響範圍沒列的:`lib/brands/constants.ts`;`app/globals.css`、`app/design/_components/tokens.ts`;`theme/default/assets.ts`、`theme/README.md`、`public/theme/default/jobs/*.webp`;`tests/unit/theme.test.ts`、`brands-schema.test.ts`、`data/fixtures/brands.sample.json`、`docs/product.md`;解析規則 179 個、測試檔 c0～c9;`tickets.base`、`wishes/` 被刪(來自 268a04a)。

需要你決定
- 說明會日期沒寫年份時寫死成 2026 年(`chingshin.ts:6`、`oninoodle68.ts:5`):① 解析規則多收「抓取日期」參數(建議) ② 沒寫年份的不收 ③ 維持寫死。
- 三份間隔等待要不要合成一個:① 只把查公司資料的搬進 `company.ts`(建議) ② 抽共用等待工具。

建議補進專案知識:潛規則表加「新增產業的連動清單」和「解析規則拿不到現在幾年」。

已查證:讀了專案設定、架構、踩雷、技術設計、crawler README、coding-rules、security;爬蟲核心檔全讀;解析規則抽樣;新套件是正牌、沒有安裝腳本、lock 檔一起更新;eslint 跑 crawler、scripts、tests/unit 沒有錯誤。

### arch-reviewer
結論:結構沒變亂。爬蟲只引用品牌領域,解析規則彼此不互相引用,也沒有繞圈引用。有兩處建議補強:lint 少擋一條邊界,另外有一個「狀態」型別宣告了卻沒用到。

🟡 建議
- lint 沒擋「爬蟲引用資料入口 `lib/data`」(`eslint.config.mjs` 第 73～74 行 G 組只放了 `NO_APP, NO_COMPONENTS, NO_THEME`)。建議新增 `NO_LIB_DATA` 加進 G 組,架構文件 lint 清單同步,並做一次弄壞驗證。
- `crawler/run.ts` 第 9～10 行 `BrandStep` 沒用到;建議刪掉,`docs/tech-v1.md`「狀態」段補一句實作只回 `done`／`failed(code)`。

⚪ 可略:`app/globals.css`、`app/design/_components/tokens.ts` 加 8 種顏色,放的地方沒錯,只是跟 plan「不動 `app/`」字面不一致。

需要你決定
- `crawler/sources.ts` 363 行超過 300 行警訊:① 架構文件註明品牌名單不受 300 行限制(建議) ② 照產業拆檔。
- 查政府公司資料的間隔寫在 `main.ts`:① 搬到 `company.ts` 改名 `createCompanyLookup`(建議) ② 維持現狀。

建議更新架構文件:「新東西放哪」加「外部服務的呼叫間隔放該服務自己的模組」;「寫成 lint 的邊界」補 `crawler/**` 不引用 `@/lib/data/*`。

已查證:讀了專案設定、架構文件、技術設計相關段落;grep 掃了 crawler/ 和 ts-loader 的引用;解析規則只引用 `../html`、`../money`、`../types`、`@/lib/brands/types`,沒有規則引用別的規則;解析規則和純計算檔沒有讀寫檔案、打網路、印訊息;解析規則只抽看 blackball。

### 處理
使用者 2026-12-11「都照建議」。
- 🔴 區名切錯:實測確認(「新市區」拆成「新市」+「區中正路」)。採納,`crawler/geocode.ts` 先找「區」;另外發現門牌查詢沒帶區名也會對到同縣市別區的同名路,改成有區名時 city=區、state=縣市;清空座標快取重跑全部,鮮茶道、麻辣天后、衣必洗、冰菓蹦等座標修正(最多差 50 公里)。測試 UNIT-08 補 4 筆。
- 金額「萬元」「30000～5萬」:實測確認。採納,`crawler/money.ts`;測試 UNIT-01 補 4 筆。
- 重複小工具:採納,`compactAddress`、`lineValueOf`、`dateWithoutYear` 放 `crawler/html.ts`,`free`、`toHalfWidthDigits` 放 `crawler/money.ts`;`lineValue` 的變形版(mej、truewin2018、longhoramen)行為不同,不合併。
- 間隔放錯地方:採納,`createCompanyLookup` 放 `crawler/company.ts`;三份不合成一個(使用者選①)。
- `BrandStep`:採納,刪掉;`docs/tech-v1.md`「狀態」補實作說明。
- 查座標逾時、錯誤原因:採納,`geocode.ts` 加逾時,連不上和回錯誤狀態碼回 `GEOCODE_FAILED` 並寫原因;實跑時 canthelp 摘要印出「Nominatim 連不上」,保留上次資料。`company.ts` 維持回 null,catch 加註解。
- 座標快取格式:採納,`geocodeCacheSchema` 放 `geocode.ts`,型別由它推出。
- 寫死 10 秒:採納,`main.ts` 用 `FETCH_DELAY_MS`。
- lint 少擋 `lib/data`:採納,`NO_LIB_DATA`,弄壞驗證會報錯;架構文件同步。
- 說明會年份:採納①,`BrandAdapter` 多收 `{ fetchedAt }`;oninoodle68 的 9/12 依抓取日算 2027。
- `sources.ts` 超過 300 行:採納①,架構文件註明名單檔除外。
- 東山鴨頭 0 個:採納①,照現況送。
- 分支帶著刪許願卡:誤判,`git log dev..HEAD` 沒有自己的 commit,刪檔已在 dev 上。
- plan 影響範圍沒列的檔:屬於需求 11,補進 plan「修改檔案」。
- ⚪ 不改:`merge.ts` 的 `only`、`geocode.ts` 的 `new Date()`、快取壞掉沒提醒、import 順序。

## 2026-12-11 plan 審查(擴充二)
審的版本:plan(擴充二當時還沒有程式;審的是改成 feePages 之後的版本)

### plan-reviewer
結論:修正後可做。整體方向對得上需求 13～16。有兩類問題要先補:一是資料格式升到版本 2 之後,舊資料和既有程式會壞;二是不少地方實作者得自己決定。

超出範圍:F1 `feeNote.url`、F8「媒合平台」摘要段單上沒直接要求,改動小,在範圍對照補一行說明對到需求 16、ERR-19。

🔴 必修
- 版本升到 2 之後,`readPrevious` 讀不了版本 1 資料檔,會當成第一次跑:`--only` 會寫出只剩 1 個品牌,全量跑時失敗的品牌整筆消失(`crawler/store.ts:25-35`、`crawler/main.ts:26,49`;`docs/tech-v1.md:202,292`)。
- `Money` 必帶 `source` 後,`AdapterOutput`、`parseMoney`、179 個解析規則型別全壞;建議加 `MoneyValue = Omit<Money, "source">`,由 `run.ts` 統一加 `source`。
- `AdapterOutput.feeNoteText` 設必填會讓 179 個規則型別錯;建議設選填。
- 升版後每次跑完有費用的品牌都會被列「有變化」(`crawler/summary.ts:23-24` 只抹品牌層 `fetchedAt`);建議同時清 `fees.*.source.fetchedAt`,UNIT-10 加一條。
- 費用頁抓失敗時會被算成「官網沒提費用」,違反 AC-15;建議用上次資料裡同一頁的項目和說明(見決定第 2 題)。
- F9 寫「沿用 `contactLinks.ts` 的連結檢查」,那支檔沒有連結檢查;改成沿用 `BrandDetail.tsx` 的 `EXTERNAL`、`LINK_CLASS`,網址由資料格式擋 https。
- 照做檢查有缺:F5 沒寫 14 個品牌、5 個洽詢品牌和費用頁網址;沒寫平台 id 和名稱;F9 沒寫文案鍵名和文字、`theme/types.ts`、來源連結位置;新測試項目缺前置、預期、判斷;缺「四種說明怎麼判斷」單元測試、平台頁轉址到別的網域、`source.name`/`url` 帶得對的測試。

🟡 建議
- 先把 dev 合進這條分支,再做 F1、F2(T-007 改過 `data/fixtures/brands.sample.json`、`tests/e2e/list.spec.ts`)。
- 「有寫但沒有金額」的項目會擋掉平台金額,`listed` 也會把只寫洽詢的項目算進去;兩處改用 `isMoneyDisclosed`。
- 禁止的平台程式沒擋;`crawler/config.ts` 加 `FEE_PLATFORMS`(id、顯示名、網域),平台頁網域要在清單內,ERR-20 加一案。
- 清單卡片整張是按鈕、表格列有點擊事件,清單上的來源只能放文字標籤。
- 洽詢品牌加盟頁只有洽詢文字時會被當成全空;`isEmptyOutput` 也看 `feeNoteText`。

⚪ 可略:ERR-20 寫明用 `isSameSite`;ACT-08 寫出 `okmart`、`simplemartretail`;架構文件「新品牌」列補 `crawler/feePages/`、`crawler/platforms/`。

需要你決定:版本 1 資料檔怎麼處理(① 讀取時換算成版本 2,建議 ② 不換算);費用頁抓失敗(① 用上次的值和說明,建議 ② 多一種「未確認」);「官網沒提費用」怎麼算確認過(① 名單人工標記,沒標又沒抓到的摘要列待確認,建議 ② 抓不到就自動當沒提);平台有金額、官網只有原文沒數字(① 用平台的,建議 ② 官網原文優先)。

### 處理
使用者 2026-12-11「都照建議」;平台調查後使用者決定「只做官網」。
- 🔴 全部採納,改在 plan 擴充二 F1(`MoneyValue`)、F2(舊版換算)、F3(`feeNoteText` 選填)、F8(費用頁失敗沿用上次)、F9(摘要清費用的 `fetchedAt`)、F10(沿用 `EXTERNAL`、`LINK_CLASS`,寫明文案)、費用頁對照表和測試項目細節。
- 🟡 採納:先合 dev(F0);用 `isMoneyDisclosed`(F7);`isEmptyOutput` 看 `feeNoteText`(F8);清單頁不改。不採納:`FEE_PLATFORMS`(不收平台,不需要)。
- 四個決定:舊版換算①、費用頁失敗①、人工標記①、有數字優先①。

## 2026-12-11 改動審查(擴充二)
審的版本:tree:49184d42217a977abc43e149b96587e921fda066(只審 `git diff b53c622` 加新檔,排除 plan 和資料檔)

### diff-blind-reviewer
結論:需求 13～16、AC-14～17 大致都有做到,但 AC-15 有一處不符:城市漢堡的費用說明是程式自己補上的「官網沒提費用」,從來沒人確認過,終端機摘要也已經不會提醒。

🔴 必修
- 不符 AC-15「沒有沒確認過的空白」:cityburger 沒有任何費用、名單沒有標記,費用說明卻是「官網沒提費用」。原因:`upgradeFromV1` 換算舊檔時先猜一個 notMentioned 但丟掉待確認記號;`crawler/fees.ts` 看到上次有說明就沿用,不算待確認。第一次跑出待確認的品牌,第二次也會因為有上次的說明而不再提醒。實跑確認:有上次資料時 `unconfirmed:false`,沒有時 `unconfirmed:true`。建議:上次是 notMentioned、名單又沒標記時回 `unconfirmed: true`(或換算時不猜);cityburger 補確認過的 `feeHint`。

🟡 建議
- tianxinfang 名單標「官網沒提費用」,但實際抓到總投資 NT$388,000,資料是「有金額」;畫面沒錯,標記過時,建議拿掉。

需要你決定
- 清心福全判成「要洽詢」,原文是「說明會…詳細講解…資金等資訊」:① 保留(建議) ② 改成官網沒提。
- 有金額的品牌詳細面板不顯示費用說明那一塊:① 保留,用金額列表示(建議) ② 有金額時也加一行。

高風險改動:資料格式版本 1 → 2(每筆金額帶來源、每個品牌有費用說明);`readPrevious` 多了舊版換算。

已查證:AC-14(7-11、OK mart、美廉社三項金額、來源官網費用頁)、AC-15(113 個品牌四種狀態,要洽詢的 4 個有原文)、AC-16(來源欄位、費用頁失敗沿用上次)、AC-17(連結開新分頁);費用相關 5 個單元測試實跑通過。

### diff-convention-reviewer
結論:大致照專案慣例寫,幾處不照慣例(不會壞):小工具抄三份、名單標記的狀態值寫兩處、三份 README 沒跟上。沒有踩到已知的坑,沒有資安問題。

🟡 建議
- `cellsAfter` 和 `type Element` 在 seven-eleven、okmart、simplemartretail 各一份;建議 `crawler/html.ts` 匯出共用。
- 名單標記的值在 `crawler/sourceSchema.ts:27`、`crawler/fees.ts:12` 各寫一次;建議 schema 從 `FEE_NOTE_STATUSES` 取,`FeeHint` 從 `BrandSource["feeHint"]` 推出。
- `data/README.md:9` 還寫 19 個品牌(現在 20 個),沒寫三種費用說明的範例品牌。
- `app/_components/brand/README.md` 沒提費用來源和費用說明,「改完跑」沒列 `tests/e2e/fees.spec.ts`。
- `tests/README.md` 沒列 `fixtures/brands/v1.json`、`unit/crawler-fee-pages.test.ts`、`e2e/fees.spec.ts`。

⚪ 可略:`crawler/README.md` 沒提 `OFFICIAL_FEE_SOURCE_NAME`、`parseCashOption`、費用頁片段;`crawlFeePages` 有 4 個位置參數;e2e 用 `.replace("{name}", …)` 填文案。

碰到 plan 影響範圍沒列的:擴充二清單沒列 `tests/e2e/list.spec.ts`(範例資料加 `sample-image`)、`crawler/adapters/cpfc2001.ts`、`u-wash.ts`、`yellowgirl.ts`(型別改 `MoneyValue`)、`tests/unit/brands-schema.test.ts`、`tests/unit/crawler-sources.test.ts`。

建議補進專案知識:改 `moneySchema`／`fees` 項目時 `crawler/store.ts` 的 `brandsFileV1Schema` 要一起看;範例資料加減品牌時 `tests/e2e/list.spec.ts` 四組排序和 `data/README.md` 品牌數要跟著改。

### arch-reviewer
結論:擴充二沒有把結構弄亂,引用方向都對,新檔放在架構文件寫好的位置。唯一要修的是技術設計文件的爬蟲接口和狀態段落沒跟著改。

🔴 必修
- `docs/tech-v1.md:172-186` 爬蟲接口段:`BrandSource` 缺 `feePages`、`feeHint`;`AdapterOutput` 缺 `feeNoteText`、費用還是舊型別;沒有 `FeeAdapter`／`FeePageOutput`;實作流程沒寫 `fees.ts`、`readPrevious` 換算舊版。
- `docs/tech-v1.md:198-203`「狀態」段沒寫費用頁那一步、費用說明判斷順序、`feeNoteText` 算進「有東西」。

⚪ 可略:`store.ts` 引用 `fees.ts`(照 plan F2,沒有繞圈);`kumon-km.ts` 自己把萬換成元(跟 `cpfc2001` 同寫法)。

建議更新架構文件:技術設計「擴充點」表加一列:費用來源保留 `platform`,取得授權後才接,畫面的「來源:{name}」不用改。

已查證:引用方向逐一核對都符合;改動檔都沒超過 300 行(`crawler/sources.ts` 376 行有例外);eslint 跑 `crawler`、`app/_components/brand`、`lib/brands`、`theme` 沒有報錯。

### 處理
使用者 2026-12-11「都照建議」。
- 🔴 待確認被沿用:採納,`crawler/fees.ts` 上次是 `notMentioned` 時照樣標待確認;測試 UNIT-13 加一條。
- 🔴 技術設計沒跟上:採納,`docs/tech-v1.md` 補 `feePages`、`feeHint`、`MoneyValue`、`feeNoteText`、`FeeAdapter`、實作流程、狀態段三條、擴充點一列。
- 城市漢堡:照建議補解析規則,但實際查頁面後只收主品牌方案的「109 萬」當總投資;「免權利金」在另一個方案(貨櫃店)卡片,不收(回報使用者)。
- 天心坊標記過時:採納,拿掉 `feeHint`。
- 清心福全維持要洽詢、有金額的品牌面板不另加說明:使用者照建議①。
- 🟡 慣例:`cellsAfter` 搬進 `crawler/html.ts`;`feeHint` 改從 `FEE_NOTE_STATUSES` 取、`FeeHint` 由 `BrandSource["feeHint"]` 推出;`data/README.md`、`app/_components/brand/README.md`、`tests/README.md`、`crawler/README.md` 補上。
- plan 影響範圍沒列的檔:補進「修改檔案」。

