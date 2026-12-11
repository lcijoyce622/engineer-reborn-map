/** 冬城門(dongcheng-men)的解析規則:https://dongcheng-men.com/ */
import { findByText, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const dongchengMenAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟方案/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟方案)" } };
  }
  // 豆花攤位式「3萬 (生財設備另計)」;專線和電話號碼是手機,總店電話和地址是門市,都不收
  const fees: AdapterOutput["fees"] = {};
  const stall = /豆花攤位式\s*(\d+(?:\.\d+)?\s*萬)/.exec(linesOf(doc).find((l) => l.includes("豆花攤位式")) ?? "");
  if (stall) fees.franchiseFee = parseMoney(stall[1], "once");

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
