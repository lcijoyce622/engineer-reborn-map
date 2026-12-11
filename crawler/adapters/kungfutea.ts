/** 功夫茶(kungfutea)的解析規則:https://www.kungfutea.com.tw/franchise/franchise-flow__1/ */
import { findAddress, findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const kungfuteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟資訊/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟資訊」標題" } };
  }
  const lines = linesOf(doc);
  const form = linksOf(doc).find((l) => /^https:\/\/docs\.google\.com\/forms\//.test(l.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(lines.join(" ")), line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: lines.map(findAddress).find((a) => a !== null) ?? null,
      companyName: null,
    },
  };
};
