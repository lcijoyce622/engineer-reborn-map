/** 7-ELEVEN(seven-eleven)的解析規則:https://www.7-11.com.tw/fr/index.asp */
import { findByText, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const sevenElevenAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟申請條件/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟申請條件」區塊" } };
  }
  const area = /營業面積\s*(\d+(?:\.\d+)?)\s*坪以上/.exec(linesOf(doc).join("\n"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: {
        phone: null,
        line: null,
        email: null,
        formUrl: linksOf(doc).find((l) => /申請加盟/.test(l.text))?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
