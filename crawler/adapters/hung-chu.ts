/** 二春外鍋燒意麵(hung-chu)的解析規則:https://www.hung-chu.com/paper/other_page.php?id=5522 */
import { findByText, findEmail, linesOf, linksOf, loadHtml, textOf } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const hungChuAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟優勢)" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);

  const fees: AdapterOutput["fees"] = {};
  if (lines.includes("免權利金")) fees.royalty = { raw: "免權利金", min: 0, max: 0, period: "monthly" };
  // 加盟方案的價格含裝潢、廚房設備、硬體設備;取二春外的超值方案(有內用)
  const plan = /^超值方案\s*(\d+\s*萬)$/.exec(lines.find((l) => /^超值方案\s*\d/.test(l)) ?? "");
  if (plan) fees.fitout = parseMoney(plan[1], "once");

  // 頁面同時有小二春和二春外兩個「我要加盟」表單,取二春外的;電話是手機,不收
  const form = links.find((link) => link.text.includes("二春外") && link.text.includes("我要加盟"));
  const line = links.find((link) => /line\.me\//.test(link.href));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: findEmail(textOf(doc)), formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
