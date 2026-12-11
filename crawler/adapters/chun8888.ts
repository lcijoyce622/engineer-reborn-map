/** 醇滷味(chun8888)的解析規則:https://www.chun8888.com/paper/other_page.php?id=14158 */
import { findAddress, findByText, findEmail, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

// 電話是手機號碼,不收;「加盟訂金 10 萬」是簽約訂金,不算保證金,不收
export const chun8888Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^加盟說明$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟說明」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  const fees: AdapterOutput["fees"] = {};
  // 「0加盟金0續約金0權利金」:金額就是 0 元
  if (/0加盟金/.test(text)) fees.franchiseFee = { raw: "0加盟金", min: 0, max: 0, period: "once" };
  if (/0權利金/.test(text)) fees.royalty = { raw: "0權利金", min: 0, max: 0, period: "monthly" };
  const equipment = /生財器具明細表，總金額\s*(\d+(?:\.\d+)?萬元)/.exec(text);
  if (equipment) fees.fitout = parseMoney(equipment[1], "once");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: findEmail(text), formUrl: null },
      hqAddress: lines.find((l) => findAddress(l) === l) ?? null,
      companyName: null,
    },
  };
};
