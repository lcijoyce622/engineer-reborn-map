/** 惠添香滷味(hts2012)的解析規則:https://hts2012.com/ */
import { findByText, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

// 電話是手機號碼、「總店地址」是門市地址,都不收
export const hts2012Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^加盟方案$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟方案」區塊" } };
  }
  const text = linesOf(doc).join("\n");

  const fees: AdapterOutput["fees"] = {};
  const total = /(\d+(?:\.\d+)?萬)，爭取/.exec(text);
  if (total) fees.totalInvestment = parseMoney(total[1], "once");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
