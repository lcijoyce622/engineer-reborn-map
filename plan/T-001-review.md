# T-001 審查紀錄

## 2026-12-10 plan 審查
審的版本:plan(當時還沒有程式)

### plan-reviewer

結論:修正後可做。整體方向和技術設計對得上,但有幾處會讓測試失敗或驗收過不了:lint 第 5 條只做了一半、試做地圖「放大後看到 3 個點」的判斷本身是錯的、沒有任何一步去開 Dependabot 漏洞警示。另外有幾個值留給實作者自己挑。

超出範圍
- 作法 10:CI 多跑了 e2e,還要另外裝 Playwright 瀏覽器;單上只要求型別檢查、lint、單元測試、打包。
- 作法 11:dependabot.yml 設了每週「版本更新」,所有套件只要有新版就會開 PR,不只是漏洞。

🔴 必修
- [現在] lint 邊界第 5 條只做到 app、theme、components、lib;scripts/、tests/、根目錄設定檔沒限制;照字面全做,scripts/serve-static.mjs 會被擋。
- [現在] UI-02「放大到台北後 3 個點」不成立:台南在畫面外,應改成台北 2 個單獨的點、沒有合併圖示。
- [現在] UI-02 放大方式列了三種沒定;改成只點 .marker-cluster,刪掉 window.__spikeMap。
- [現在] ACT-06 預期漏洞警示開著,但沒有開啟的步驟;作法 13 補 vulnerability-alerts、automated-security-fixes。
- [現在] 作法 1 部分套件沒寫版本(typescript、eslint、@types/*、react、react-dom)。
- [現在] 作法 15 commands 的值沒寫死。

🟡 建議
- [送出前] ACT-01 沒驗 npm run dev 啟動。
- [送出前] ACT-07 沒驗主分支 CI 和部署的是最新 commit。
- [送出前] 點合併套件的樣式沒引入。
- [送出前] 靜態伺服器:路徑判斷會放行 out2 這類同層資料夾;壞掉的 % 會讓伺服器掛掉。
- [送出前] ERR-01 沒寫怎麼找出首頁引用的 JS 和 CSS。

⚪ 可略:task-board 沒有 typecheck、test:unit、check 指令(brief 已寫死);coding-rules.md 路徑沒寫、少了「對外的接口」;試做頁位置跟架構文件不同(暫時頁可接受);brief 多了 serve 指令;ERR-01 對應標錯,應為品質屬性 3。

需要你決定
- lint 第 5 條套到哪裡:① 除 crawler/、lib/data/ 外全部,scripts/ 放行,架構文件補例外(建議) ② 只套 app、theme、components、lib。
- CI 要不要跑 e2e:① 留著(建議,plan 寫明多做) ② 只照單。
- Dependabot 範圍:① 只開漏洞修補(建議) ② 照 plan 開版本更新。
- 打包失敗不上線怎麼驗:① 靠 Cloudflare 機制,附部署紀錄截圖(建議) ② 推壞掉的分支實測。

已查證:技術設計 T-001 每一項都有對應;lint 五條逐條比對;task-board 參考檔存在;.gitignore 已排除產出;分支已建。沒查證:套件版本號、外掛雜湊值(需要連網)。

### 處理
- lint 第 5 條:採納;使用者選「全部套,只放行 scripts/」;架構文件、實作清單第 6 步加 F 組、ACT-03 加 tests 探針
- UI-02 預期數量、放大方式:採納,改成點合併圖示後 2 個點
- 漏洞警示:採納,作法 13 加兩個 PUT
- 套件版本:採納,版本都查過存在(`@types/node` 用 22.20.7)
- commands 值:採納,作法 15 寫死
- 🟡 dev 啟動、主分支最新版、合併樣式、靜態伺服器兩個漏洞、ERR-01 找引用檔:全部採納
- CI 跑 e2e:使用者決定留著,單的需求 4 補上
- Dependabot:使用者決定只收漏洞修補,單的需求 5 改寫
- 打包失敗不上線:使用者決定靠 Cloudflare 機制加截圖

## 2026-12-10 改動審查
審的版本:tree:0b01da001de651d2829d29c5a1c09cac4349cc7d

### diff-blind-reviewer

結論:程式裡的需求都做到了,但有一條 lint 邊界漏掉了一種副檔名,還有幾處需求以外的改動。GitHub 和 Cloudflare 那幾條沒辦法從程式判斷。

🔴 必修
- [現在] 不符:需求 3「除了 lib/data、crawler、scripts,其他檔都不能引用 fs」。根目錄或 tests 裡的 `.mts`、`.cts`、`.jsx`、`.cjs` 檔引用 fs,lint 不會擋(假的 `vitest.config.mts` 內容 `import a from "node:fs"` 通過;放 `tests/x.ts` 會報錯)。證據:eslint.config.mjs:58。建議:改成 `files: ["**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"]`。

🟡 建議
- [送出前] 多改:`tsconfig.tsbuildinfo` 是自動產生的暫存檔,`.gitignore` 沒排除。建議加 `*.tsbuildinfo`。
- [送出前] 多改:`.claude/project.json` 多了 `commands`、`devServer`,需求沒提。

⚪ 可略:tickets/T-001.md 有改但不在審查資料;next.config.ts 多開 trailingSlash、reactStrictMode;lint 把共用元件規則套到整個 components/**,比文件寫的 components/ui/** 大;相對路徑或動態載入引用,lint 擋不到。

需要你決定
- 新增 scripts/serve-static.mjs 並改架構文件 lint 邊界:① 保留(建議)② 拿掉。
- CI 沒有單獨的打包步驟(打包在 e2e 前自動跑):① 保留(建議)② e2e 前加 `npm run build`。

高風險改動:ci.yml 兩個雜湊值離線無法確認;dependabot `open-pull-requests-limit: 0` 要靠 repo 另外開 Dependabot security updates。

已查證:需求 2、3、7、8 對過程式;lint 用 stdin 實測;npm run lint、單元測試通過;需求 1、6、AC-4、AC-6 要到 GitHub、Cloudflare 確認。

### diff-convention-reviewer

結論:大致符合專案慣例,資安沒有問題;有幾處小地方不照慣例,沒有踩到已知的坑。

🟡 建議
- [送出前] `tsconfig.tsbuildinfo` 會進版控;建議 `.gitignore` 加 `*.tsbuildinfo`。
- [送出前] 埠號 3100 在 package.json 的 `serve` 又寫一次;建議改成 `node scripts/serve-static.mjs`。
- [送出前] 試做地圖兩個資料夾沒有 README;建議 app/README.md 把 spike-map 拆成三行各一句。

⚪ 可略:網站名稱在 layout、page 各寫一次、元件裡有直接寫的文字(theme 由 T-002/T-003 做);serve-static.mjs 的 console.log 是啟動訊息。

碰到 plan 影響範圍沒列的:docs/architecture.md lint 最後一條改了(plan 沒列);tsconfig.tsbuildinfo。

需要你決定
- next-env.d.ts 要不要進版控:① 照 Next 範本加進 .gitignore(建議)② 進版控。

建議補進專案知識:埠號 3100 三處連動;點合併樣式要自己引入、點圖示用 L.divIcon。

已查證:專案還沒有慣例資料;資安照 security.md 掃過,沒有問題;lint 五條和架構文件一致。

### arch-reviewer

結論:結構沒變亂。分層、引用方向、檔案位置都對得上;只有 lint 邊界在幾種寫法下擋不住。

🟡 建議
- 相對路徑(`../crawler/a`)或不帶子路徑(`@/crawler`)能繞過 lint 邊界;建議每組 group 補 `@/xxx`、`**/xxx`、`**/xxx/*`。
- 根目錄 `.mts` 不受 fs 規則管;建議 F 組副檔名加 mts、cts、cjs。

⚪ 可略:試做頁放 app/spike-map/_components/(暫時頁,好清);tsconfig.tsbuildinfo 建議排除。

需要你決定
- `require("fs")`、動態 `import()` 擋不住:① 先不處理,等用到時再補(建議)② 這次加 no-restricted-syntax。

建議更新架構文件:「新東西放哪」加「試做頁、暫時頁」;「寫成 lint 的邊界」補別名和相對路徑都要擋、涵蓋哪些副檔名。

### 處理
- 主對話實測:`.mts` 引用 node:fs → lint 結束碼 0(確認是真的);`app/x.ts` 用 `../crawler/a` → 結束碼 0(確認是真的)
- 🔴 F 組副檔名:採納,eslint.config.mjs 改成 ts、tsx、mts、cts、js、jsx、mjs、cjs
- 相對路徑繞過:採納,每組加 `layer()`(別名、不帶子路徑、相對路徑)
- tsbuildinfo、next-env.d.ts:使用者同意加進 .gitignore,不進版本
- 埠號重複:採納,package.json 的 serve 拿掉 3100
- 試做頁 README:採納,app/README.md 拆成三行
- 架構文件:採納,補「試做頁、暫時頁」和 lint 涵蓋範圍
- require／import():使用者決定先不處理,架構文件和 eslint 註解寫明限制
- project.json commands:誤判(plan 第 15 步本來就要做)
- serve-static 保留、CI 不另加打包步驟:照審查建議 ①
- components/** 範圍比 components/ui/** 大:保留(components 底下目前只規劃 ui)
