/** 大呼過癮(ohoh-yes)的解析規則:https://www.ohoh-yes.com.tw/zh-tw/join */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const ohohYesAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業資金/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「創業資金」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  // A、B、C 三種店型各一個金額,取第一個 A 型(不自己加總)
  const fees: AdapterOutput["fees"] = {};
  const total = /A型\s*[:：]\s*(\d+(?:\.\d+)?\s*萬)/.exec(text)?.[1];
  if (total) fees.totalInvestment = parseMoney(total, "once");

  // 頁尾 T+ 是電話、F+ 是傳真;加盟專線是手機,不收
  const telIndex = lines.findIndex((l) => /^T\+$/.test(l));
  const form = linksOf(doc).find((l) => l.text === "加盟表單");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: telIndex === -1 ? null : findPhone(lines[telIndex + 1] ?? ""),
        line: null,
        email: findEmail(text),
        formUrl: form?.href ?? null,
      },
      hqAddress: findAddress(text),
      companyName: null,
    },
  };
};
