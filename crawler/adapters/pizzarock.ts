/** Pizza Rock 搖滾披薩(pizzarock)的解析規則:https://www.pizzarock.com.tw/pizza-rock-franchise.html */
import { findByText, findEmail, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const pizzarockAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟主需要負擔的部分/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟主需要負擔的部分)" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  const fees: AdapterOutput["fees"] = {};
  // 金額用中文數字寫,parseMoney 看不懂,只留原文;括號裡的「不包含加盟金…」說明不放進原文
  const fitout = /裝潢施工以及設備用品費用[:：]\s*([^(（\n]+)/.exec(text)?.[1].trim();
  if (fitout) fees.fitout = parseMoney(fitout, "once");
  // 權利金是營業額的百分比,不是金額,只留原文
  const royalty = /每月權利金[:：]\s*(.+)/.exec(text)?.[1].trim();
  if (royalty) fees.royalty = { raw: royalty, min: null, max: null, period: "monthly" };

  // 「19 間據點」沒分直營加盟,店數留空
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: findEmail(text), formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
