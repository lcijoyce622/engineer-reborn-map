/** 早安公雞(morningchicken)的解析規則:https://www.morningchicken.com.tw/franchise/ */
import { findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const morningchickenAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  const hotline = findByText(doc, /加盟專線/);
  if (!hotline) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專線」區塊" } };
  }
  const text = linesOf(doc).join("\n");

  // 官網不公開費用明細,只寫「開店準備資金需新台幣 100 萬元以上」
  const fees: AdapterOutput["fees"] = {};
  const preparation = /開店準備資金需(新台幣\s*\d+\s*萬元以上)/.exec(text)?.[1];
  if (preparation) fees.totalInvestment = parseMoney(preparation, "once");
  const area = /(\d+(?:\.\d+)?)\s*坪以上/.exec(text);
  // 信箱後面緊接「Facebook」連結文字,從 mailto 連結取
  const mailto = linksOf(doc).find((l) => l.href.startsWith("mailto:"));

  // 表單在頁面內(連結是頁內錨點),沒有網址
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: mailto ? findEmail(mailto.href) : null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
