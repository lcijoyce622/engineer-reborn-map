/** 尋蜜可頌鯛(fishcroissant)的解析規則:https://www.fishcroissant.com/paper/other_page.php?id=2038 */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const fishcroissantAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業準備金/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「創業準備金」區塊" } };
  }
  const text = linesOf(doc).join("\n");

  // 店面裝潢、器材及其他分開寫,不自己加總,裝潢設備不收
  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = /加盟金\s*(\d+(?:\.\d+)?\s*萬)/.exec(text)?.[1];
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee, "once");
  const deposit = /權利保證金\s*(\d+(?:\.\d+)?\s*萬)/.exec(text)?.[1];
  if (deposit) fees.deposit = parseMoney(deposit, "once");
  const total = /創業準備金\s*(\d+(?:\.\d+)?\s*[～~]\s*\d+(?:\.\d+)?\s*萬元?)/.exec(text)?.[1];
  if (total) fees.totalInvestment = parseMoney(total, "once");

  const hotline = /洽詢電話[：:]\s*([^，,。\s]+)/.exec(text)?.[1];
  const line = linksOf(doc).find((link) => LINE_URL.test(link.href));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: hotline ? findPhone(hotline) : null,
        line: line?.href ?? null,
        email: findEmail(text),
        formUrl: null,
      },
      hqAddress: findAddress(text),
      companyName: null,
    },
  };
};
