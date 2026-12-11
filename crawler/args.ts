/** 命令列參數:目前只有 --only <品牌 id>。 */
import type { Result } from "@/lib/brands/types";

export type CrawlArgs = { only: string | null };

const bad = (message: string): Result<CrawlArgs, "BAD_ARGS"> => ({
  status: "error",
  error: { code: "BAD_ARGS", message },
});

/** 解析參數;--only 只收一個品牌 id,而且要在名單裡 */
export function parseArgs(argv: string[], knownIds: string[]): Result<CrawlArgs, "BAD_ARGS"> {
  let only: string | null = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg !== "--only") return bad(`不認得的參數:${arg}`);
    if (only !== null) return bad("--only 只能給一個品牌");
    const id = argv[i + 1];
    if (id === undefined || id.startsWith("--")) return bad("--only 後面要接品牌 id");
    if (!knownIds.includes(id)) return bad(`名單裡沒有這個品牌:${id}`);
    only = id;
    i += 1;
  }
  return { status: "ok", value: { only } };
}
