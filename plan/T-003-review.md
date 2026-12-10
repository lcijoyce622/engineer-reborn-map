# T-003 審查紀錄

## 2026-12-10 plan 審查
審的版本:plan(當時還沒有程式)

### plan-reviewer
結論:修正後可做。範圍、分層和前提大致都查得到依據,只有兩處需要先補:範例檔「超長名稱」那個品牌的字數不夠,自己的測試會失敗;「月付但金額未公開」要顯示什麼沒寫,實作的人得自己決定。

🔴 必修(不改會出錯)
- [現在] 範例檔「超長名稱」的品牌其實只有 28 個字,但 ACT-09 第 4 點要求至少 30 字,照實作清單做出來這條測試一定失敗。證據:實作清單 `brief.md` 第 68 行的品牌名「芭樂果實研究所附設當季鮮果切盤與水果攤專門店旗艦加盟總部」,用 python `len()` 算出 28(已確認)。建議:`brief.md` 第 68 行把名稱結尾從「…旗艦加盟總部」改成「…旗艦加盟招募總部服務中心」(32 字),或把 ACT-09 第 4 點改成「≥ 28 字」。
- [現在] 金額是月付、但最小值和最大值都沒有時,要顯示「每月 未公開」還是「未公開」沒寫,實作的人得自己選。證據:`brief.md` 第 48 行同時寫了「都 null → 未公開」和「monthly → 前面加 每月」,沒講兩條遇到時誰優先;ACT-07 也沒有這組資料(已確認)。建議:先在「需要你決定」選定;`brief.md` 第 48 行補一句「都 null 時不加『每月』,一律『未公開』」,ACT-07 加一筆 `{min:null,max:null,period:'monthly'}` → `未公開`。

🟡 建議(不改也能做,但有風險)
- [送出前] ACT-13 和 REG-01 在本機跑時,如果 3100 埠已經有伺服器(例如上一次留下的),e2e 會直接沿用舊的,不會重新打包。結果 ACT-13 會「通過」,其實沒驗到東西。證據:`playwright.config.ts:18` 寫 `reuseExistingServer: !process.env.CI`;Playwright 原始碼 `node_modules/playwright/lib/runner/index.js:930-933` 偵測到埠已經有人用就直接 return(已確認)。建議:plan 的 ACT-13、REG-01「前置」加一行「確認 3100 埠沒有在跑的伺服器(`lsof -i :3100` 沒輸出)」。
- [現在] 作法 2 的 `schema.ts` 要用作法 3 才寫的 `Result` 型別,作法 3 的 `types.ts` 又要從 `schema.ts` 推型別,兩個檔會互相引用,而且順序是先寫 2 再寫 3。證據:plan 第 36、37 行(已確認)。建議:作法 3 補一句「`schema.ts` 用 `import type { Result } from './types'` 引用」,或把 `Result` 的定義移到作法 1 之後、作法 2 之前。

⚪ 可略:有幾項格式檢查沒有對應測試:`generatedAt`、`freshness.since` 的日期格式、`lat`/`lng` 範圍、email 格式;沒有單上的驗收條件直接要求這些,但補一兩筆比較完整。ERR-16、ACT-13 要靠 Next 打包失敗時把錯誤訊息印出來才判斷得了;Playwright 預設會轉出打包程式的錯誤輸出(已確認),Next 會不會把原文印出來則是推測,第一次跑時順便確認就好。

驗收條件對照:AC-1～AC-8 都對到作法和測試(AC-7 的 ACT-09 受第一條必修影響)。
照做檢查:兩處要實作的人自己決定,都已列進必修。模糊詞檢查:沒有模糊詞。

需要你決定
- 月付的費用如果沒公開金額,畫面上要寫什麼:① 只寫「未公開」(建議) ② 寫「每月 未公開」

已查證:zod 4.6.7 的 strictObject、限定開頭的 z.url、內建繁中錯誤訊息可只套一次;Playwright webServer.env 會合併環境變數;lint 允許 lib/data 讀檔、擋 lib/brands 和 tests;vitest 沒設 @/ 別名、tsconfig 開了 resolveJsonModule;產業 id、門檻、Result 格式、e2e 用範例檔都跟技術設計一致;範例檔門檻分布和 ACT-01、02、05、07 的預期值手算核對過;專案沒有 CLAUDE.md、爆炸半徑表、潛規則表、踩雷紀錄。

### 處理
使用者決定:照審查全部改(2026-12-10)。
- 🔴 超長名稱:採納,實作清單第 7 步品牌名改成 34 字「芭樂果實研究所附設當季鮮果切盤與水果攤專門店旗艦加盟招募總部服務中心」。
- 🔴 月付未公開:採納,使用者選「只寫未公開」;實作清單第 5 步補「月付也一樣,不加每月」,plan ACT-07 加一筆 `{min:null,max:null,period:'monthly'}` → `未公開`。
- 🟡 e2e 沿用舊伺服器:採納,plan ACT-13、REG-01 前置加「3100 埠沒有在跑的伺服器」。
- 🟡 型別互相引用:採納,plan 作法 3 和實作清單第 3 步寫明兩邊只用 `import type`。
- ⚪ 沒對到測試的格式檢查:不另加測試,單上沒要求。

## 2026-12-10 改動審查
審的版本:tree:396f61fab55a9cc64bd61af28e6a0a103dda197e

### diff-blind-reviewer
結論:需求都有做到,沒找到需求以外的改動。

⚪ 可略:網址驗證會放過 `https:a` 這種沒有網域的寫法(實際跑過,結果是通過驗證)。它還是 https,不算危險連結,需求只要求擋非 https。

高風險改動(對得上需求,但請人工再看):
- 首頁 `app/page.tsx:7` 打包時會呼叫 `loadBrands()`,所以資料檔壞掉就會擋住整站部署。
- `playwright.config.ts:18` 讓 e2e 改用範例檔打包。
- `lib/brands/schema.ts` 是爬蟲和網站共用的資料驗證。

已查證:需求 1～6 和 AC-1～AC-6、AC-8 都逐條對過程式,也實際跑過(單元測試全過;資金門檻 49/50/150/300 萬/沒有 → 五級正確;金額三組輸入正確;`javascript:` 訊息「- brands[0](id: pearl-lab).franchiseUrl:只收 https 網址」;少 name 訊息寫出 `brands[0](id: pearl-lab).name`;四種排序未公開排最後;範例檔 11 個品牌涵蓋 10 職業和五種極端值;`data/brands.json` 是空清單)。AC-7 沒實際跑(打包會寫輸出檔,超出唯讀),要實際跑一次 `npm run build` 確認。

### diff-convention-reviewer
結論:大致照專案慣例寫。沒有資安問題,也沒踩到已知的坑;只有幾處小地方不照慣例(測試裡的型別硬轉、同一檔案兩種寫法),另有一處文件跟架構文件對不上,要你決定。

🟡 建議
- [送出前] 測試裡有幾處用 `as` 硬轉型別而且沒寫理由,`as never` 等於關掉型別檢查。證據:`tests/unit/brands-schema.test.ts:26`(`stale as never`)、`:182`(`makeFile([]) as Record<string, unknown>`)、`tests/unit/brands-derive.test.ts:24`(`as IndustryId[]`,已標 `BrandFilter` 型別,用不到)、`tests/unit/load-brands.test.ts:34`(`(error as Error)`)。慣例出處:`coding-rules.md`「資料進來先驗證」。建議:schema 測試第 24 行改成 `const stale: Brand["freshness"] = {...}`,拿掉第 26 行 `as never`;`brand-builder.ts:23` 的 `makeFile` 回傳型別改 `Record<string, unknown>`,拿掉第 182 行的轉型;derive 測試第 24 行拿掉 `as IndustryId[]`。
- [送出前] `tests/unit/load-brands.test.ts:28-39` 的 ERR-15 用 try/catch 加 `as Error`,同檔 ERR-13、ERR-14 用 `expect(() => loadBrands()).toThrow(...)`。建議:ERR-15 改成 `toThrow(/品牌資料檔格式不對[\s\S]*invalid-url\.json[\s\S]*bad-link[\s\S]*franchiseUrl/)`。

⚪ 可略:三個測試檔各自定義造金額的小函式,可收進 `brand-builder.ts`,不合併也沒關係。`loadBrands.ts`、`schema.ts` 的錯誤訊息寫在程式裡,但只給開發者看。

需要你決定
- 金額顯示文字放在 `lib/brands/constants.ts` 的 `MONEY_TEXT`,但 `docs/architecture.md`「新東西放哪」寫給人看的文字放 `theme/default/copy.ts`;品牌規則層不能引用主題。`docs/tech-v1.md` 已改寫在 constants,架構文件沒跟著改。① 在架構文件補一句「金額、數量的顯示單位放 `lib/brands/constants.ts`」(建議) ② 字搬到主題、由畫面傳進金額函式(不採用)。

建議補進專案知識:打包預設讀 `data/brands.json`、`BRANDS_FILE` 可改;本機 3100 已有伺服器時 e2e 會沿用(`reuseExistingServer`)。建議記進潛規則表(目前還沒有)。

已查證:專案沒有 CLAUDE.md、`.claude/rules/`、爆炸半徑表、潛規則表、踩雷紀錄、共用函式清單;typecheck、lint 實跑通過;掃了除錯輸出、TODO、HTML 注入寫法、前端環境變數、`as`;套件、lock、CI 沒動;範例資料網址都是 example.com、統編 LINE 為 null、電話全零;改到的檔都在 plan 範圍內。

### arch-reviewer
結論:結構沒變亂。分層和引用方向都照架構文件走,接口也跟技術設計對得上。只有一處顯示文字放的位置,架構文件和技術設計講法不一樣,要補文件。

🟡 建議
- 金額顯示用的文字放在 `lib/brands/constants.ts`,跟 `docs/architecture.md`「新東西放哪」(給人看的文字 → `theme/default/copy.ts`)不同;`docs/tech-v1.md` 已寫明放 constants,兩份互相矛盾。建議:架構文件「新東西放哪」加一列「金額、數量的顯示單位和固定字(萬、元、起、未公開、—) → `lib/brands/constants.ts`,大寫底線」,原來那列改成「梗文案、畫面上的錯誤文字」。

⚪ 可略:`schema.ts` 和 `types.ts` 只用型別互相引用,打包後不會互相載入,README 也寫了。中文錯誤訊息只在打包時給開發者看,放 lib 合理。

需要你決定
- lint 沒擋 `lib/brands` 引用 `lib/data`(`eslint.config.mjs` D 組只擋 app、components、crawler、theme、fs);目前沒人這樣引用。① D 組加一條擋 `@/lib/data`、`../data`,補進架構文件「寫成 lint 的邊界」(建議) ② 先不加。

已查證:品牌領域只引用 zod 和自己資料夾;資料入口只引用品牌領域和 node:fs、node:path;首頁只引用資料入口;測試沒引用 fs;每個檔 150 行內;七個接口跟技術設計「共用接口」一致。

### 處理
使用者決定:全部照改(2026-12-10)。
- 慣例審 🟡 `as` 硬轉:採納,`brands-schema.test.ts`、`brands-derive.test.ts`、`brand-builder.ts` 拿掉轉型。
- 慣例審 🟡 ERR-15 寫法不一致:採納,改成 `toThrow(正則)`。
- 慣例審、架構審 顯示文字放哪:採納,`docs/architecture.md`「新東西放哪」加一列。
- 架構審 lint 擋 `lib/brands` 引用 `lib/data`:採納,`eslint.config.mjs` 加 `NO_DATA_ENTRY`;弄壞驗證兩種寫法都報錯;架構文件「寫成 lint 的邊界」補一條。
- 需求盲審 ⚪ `https:a` 會過:不改,單只要求擋非 https。
- 慣例審 ⚪ 造金額小函式重複:不改(用途不同)。
- 慣例審 建議補潛規則表:S8 再問。
