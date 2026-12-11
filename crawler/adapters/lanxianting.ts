/** 藍象廷泰式火鍋(lanxianting)的解析規則:https://www.lanxianting.com.tw/affiliate/index.php?index_id=24 */
import { findByText, findEmail, findPhone, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

// 權利金新竹以南、花東另有較高價,只收一般地區;商業本票 100 萬不收(保證金只收履約保證金)
export const lanxiantingAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟辦法/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟辦法」區塊" } };
  }
  const text = linesOf(doc).join("\n");

  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = /加盟金[：:]\s*(\d+萬(?:\([^)]*\))?)/.exec(text);
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee[1], "once");
  const deposit = /履約保證金[：:]\s*(\d+萬(?:\([^)]*\))?)/.exec(text);
  if (deposit) fees.deposit = parseMoney(deposit[1], "once");
  const royalty = /經營權利金[：:]\s*(\d[\d,]*(?:\([^)]*\))?\/每月)/.exec(text);
  if (royalty) fees.royalty = parseMoney(royalty[1], "monthly");

  const area = /店舖需求面積[：:]\s*(\d+)\s*坪以上/.exec(text);

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: findEmail(text), formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
