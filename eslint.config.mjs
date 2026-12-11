import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * 分層的引用邊界,跟 docs/architecture.md「寫成 lint 的邊界」一致。
 * 同一個檔符合好幾組時 no-restricted-imports 只有最後一組生效;
 * 所以每組用 ignores 排開有自己規則的檔,讓每個檔只落在一組。
 * 擋不住:require("fs")、執行時才載入的 import()(等用到時再補,見 docs/architecture.md)。
 */
// 一個資料夾的別名寫法和相對路徑寫法都要擋,例如 @/crawler、@/crawler/x、../crawler、../crawler/x
const layer = (name) => [`@/${name}`, `@/${name}/*`, `**/${name}`, `**/${name}/*`];

const boundary = ({ files, ignores, rules }) => ({
  files,
  ...(ignores ? { ignores } : {}),
  rules: { "no-restricted-imports": ["error", { patterns: rules }] },
});

const NO_CRAWLER = {
  group: layer("crawler"),
  message: "網站程式不引用爬蟲(docs/architecture.md)。",
};
const NO_FS = {
  group: ["node:fs", "node:fs/*", "fs", "fs/*"],
  message: "只有資料入口 lib/data、爬蟲 crawler、本機工具 scripts 可以讀寫檔案(docs/architecture.md)。",
};
const NO_LIB = {
  group: layer("lib"),
  message: "共用元件只收 props,不引用 lib(docs/architecture.md)。",
};
const NO_APP = {
  group: layer("app"),
  message: "下層不引用畫面層 app(docs/architecture.md)。",
};
const NO_COMPONENTS = {
  group: layer("components"),
  message: "lib 不引用共用元件(docs/architecture.md)。",
};
const NO_THEME = {
  group: layer("theme"),
  message: "這一層不引用主題素材 theme(docs/architecture.md)。",
};

// 品牌領域在資料入口的下層:lib/brands 不引用 lib/data(別名和相對路徑)
const NO_LIB_DATA = {
  group: ["@/lib/data", "@/lib/data/*", "**/lib/data", "**/lib/data/*"],
  message: "爬蟲不引用資料入口 lib/data(docs/architecture.md)。",
};
const NO_DATA_ENTRY = {
  group: ["@/lib/data", "@/lib/data/*", "../data", "../data/*"],
  message: "品牌領域是純計算,不引用資料入口 lib/data(docs/architecture.md)。",
};

const NO_THEME_INTERNALS = {
  group: ["@/theme/default", "@/theme/default/*", "**/theme/default", "**/theme/default/*"],
  message: "頁面只從 @/theme 拿文案和圖片,不直接引用 theme/default(docs/architecture.md)。",
};

const LIB_RULES = [NO_APP, NO_COMPONENTS, NO_CRAWLER, NO_THEME];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // A 畫面:素材只從 @/theme 拿
  boundary({ files: ["app/**"], rules: [NO_CRAWLER, NO_FS, NO_THEME_INTERNALS] }),
  // A2 主題素材:theme/index.ts 自己要引用 theme/default
  boundary({ files: ["theme/**"], rules: [NO_CRAWLER, NO_FS] }),
  // B 共用元件
  boundary({ files: ["components/**"], rules: [NO_CRAWLER, NO_LIB, NO_APP, NO_THEME, NO_FS] }),
  // C 其他 lib
  boundary({ files: ["lib/**"], ignores: ["lib/data/**", "lib/brands/**"], rules: [...LIB_RULES, NO_FS] }),
  // D 品牌領域:純計算
  boundary({ files: ["lib/brands/**"], rules: [...LIB_RULES, NO_DATA_ENTRY, NO_FS] }),
  // E 資料入口:打包時讀資料檔
  boundary({ files: ["lib/data/**"], rules: LIB_RULES }),
  // G 爬蟲:不引用畫面、共用元件、主題素材、資料入口
  boundary({ files: ["crawler/**"], rules: [NO_APP, NO_COMPONENTS, NO_THEME, NO_LIB_DATA] }),
  // F 其他所有檔(tests、根目錄設定檔)
  boundary({
    files: ["**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"],
    ignores: ["app/**", "theme/**", "components/**", "lib/**", "crawler/**", "scripts/**"],
    rules: [NO_FS],
  }),
  // Node 直接跑 TypeScript(爬蟲):只當型別用的 import 要寫 type,不然執行時才會壞
  {
    files: ["crawler/**", "lib/brands/**", "scripts/**"],
    rules: { "@typescript-eslint/consistent-type-imports": "error" },
  },
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);

export default eslintConfig;
