/** 一沐日(aniceholiday)的解析規則:https://www.aniceholiday.com.tw/join */
import { findByText, loadHtml, textOf } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

// 「加盟金[ 350萬］」:括號半形全形混用
const FRANCHISE_FEE = /加盟金\s*[[［]\s*([^\]］]+?)\s*[\]］]/;

export const aniceholidayAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟諮詢表格/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟諮詢表格」區塊" } };
  }
  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = FRANCHISE_FEE.exec(textOf(doc));
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee[1], "once");

  // 資金預算的選項(400萬~470萬)是申請人選的預算,不是費用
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
