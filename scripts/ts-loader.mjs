/**
 * 讓 Node 直接跑專案裡的 TypeScript(爬蟲用):認得 `@/` 寫法、補上沒寫的 `.ts` 副檔名。
 * 用法:node --import ./scripts/ts-loader.mjs crawler/main.ts
 * 版本檢查要在任何 import 之前:舊版 Node 沒有 registerHooks,靜態 import 會在檢查前就失敗。
 */
const MIN_NODE = [22, 18]; // registerHooks 從 22.15 有;型別剝除從 22.18 預設開啟
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < MIN_NODE[0] || (major === MIN_NODE[0] && minor < MIN_NODE[1])) {
  console.error(`爬蟲要 Node ${MIN_NODE.join(".")} 以上,先跑 nvm use`);
  process.exit(1);
}

const { registerHooks } = await import("node:module");
const { existsSync, statSync } = await import("node:fs");
const path = await import("node:path");
const { fileURLToPath, pathToFileURL } = await import("node:url");

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CANDIDATE_SUFFIXES = [".ts", ".tsx", "/index.ts"];

/** base 本身是檔案就用它,否則依序補副檔名;都找不到回 null */
function findFile(base) {
  if (existsSync(base) && statSync(base).isFile()) return base;
  for (const suffix of CANDIDATE_SUFFIXES) {
    if (existsSync(base + suffix)) return base + suffix;
  }
  return null;
}

function isRelative(specifier) {
  return specifier.startsWith("./") || specifier.startsWith("../");
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    let base = null;
    if (specifier.startsWith("@/")) {
      base = path.join(ROOT, specifier.slice(2));
    } else if (isRelative(specifier) && context.parentURL?.startsWith("file:") && context.parentURL.endsWith(".ts")) {
      base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    }
    const file = base ? findFile(base) : null;
    return nextResolve(file ? pathToFileURL(file).href : specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".ts")) {
      return nextLoad(url, { ...context, format: "module-typescript" });
    }
    return nextLoad(url, context);
  },
});
