# 軟體工程師失業轉生地圖

被 AI 取代的工程師,在地圖上找加盟轉生的路;全靜態網站(Next 靜態輸出),沒有伺服器。

## 需要什麼

Node 22(專案根目錄有 `.nvmrc`,執行 `nvm use`)。

## 安裝與啟動

```bash
nvm use
npm ci
npm run dev   # http://localhost:3002(固定 3002,避免跟其他專案搶 3000)
```

## 檢查

```bash
npm run check      # 型別、lint、單元測試、套件漏洞(中度以上就失敗)
npm run test:e2e   # 先打包,再用 scripts/serve-static.mjs 開在 3100 跑 Playwright
```

## 資料夾分工

分層與引用方向見 [`docs/architecture.md`](docs/architecture.md)。目前存在的資料夾:

- [`app/`](app/README.md):畫面層(頁面、版面、設計範例頁 `/design`)
- [`components/`](components/README.md):共用元件
- [`theme/`](theme/README.md):主題素材(文案、圖片對照表);圖片在 `public/theme/`
- [`scripts/`](scripts/README.md):本機工具(靜態伺服器);可以讀寫檔案
- [`tests/`](tests/README.md):單元測試和 e2e
- `.github/`:CI 和 Dependabot 設定

`lib/`、`crawler/` 由之後的單建立;引用邊界已經寫在 `eslint.config.mjs`。

## 部署

Cloudflare Pages 連這個 repo 的 `main`:建置指令 `npm run build`、輸出資料夾 `out`、環境變數 `NODE_VERSION=22`。

## 文件

- [`docs/product.md`](docs/product.md):產品規劃
- [`docs/tech-v1.md`](docs/tech-v1.md):技術設計
- [`docs/architecture.md`](docs/architecture.md):分層與引用邊界
- [`docs/design.md`](docs/design.md):設計規範(範例頁 `/design`)
