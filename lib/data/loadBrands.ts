/** 資料入口:網站唯一讀品牌資料檔的地方,只在打包時跑(docs/tech-v1.md「模組」「出錯的情況」)。 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseBrandsFile } from "../brands/schema";
import type { BrandsFile } from "../brands/types";

export const DEFAULT_BRANDS_FILE = "data/brands.json";
export const BRANDS_FILE_ENV = "BRANDS_FILE";

function brandsFilePath(): string {
  const fromEnv = process.env[BRANDS_FILE_ENV]?.trim();
  return resolve(process.cwd(), fromEnv || DEFAULT_BRANDS_FILE);
}

function isFileNotFound(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

/**
 * 讀品牌資料檔並驗證。
 * 檔案不見、不是 JSON、格式不對都直接丟錯,讓打包失敗、網站維持上一版。
 */
export function loadBrands(): BrandsFile {
  const path = brandsFilePath();

  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch (error) {
    if (isFileNotFound(error)) {
      throw new Error(
        `找不到品牌資料檔:${path}。正式資料由爬蟲產生;開發時可以設 ${BRANDS_FILE_ENV}=data/fixtures/brands.sample.json。`,
        { cause: error },
      );
    }
    throw error;
  }

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`品牌資料檔不是合法的 JSON:${path}(${reason})`, { cause: error });
  }

  const result = parseBrandsFile(json);
  if (result.status === "error") {
    throw new Error(`品牌資料檔格式不對:${path}\n${result.error.message}`);
  }
  return result.value;
}
