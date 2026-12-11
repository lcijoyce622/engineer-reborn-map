/** 漢堡大師(hambdas)的解析規則:https://www.hambdas.com/%E6%97%A9%E9%A4%90%E5%BA%97%E5%8A%A0%E7%9B%9F/ */
import { findAddress, findByText, findCompanyName, findEmail, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const hambdasAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟金與權利金/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟金與權利金」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const capture = (pattern: RegExp): string | null => {
    for (const line of lines) {
      const m = pattern.exec(line);
      if (m) return m[1];
    }
    return null;
  };

  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = capture(/加盟金[：:]\s*(.+)$/);
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee, "once");
  const deposit = capture(/保證金[：:]\s*(.+)$/);
  if (deposit) fees.deposit = parseMoney(deposit, "once");
  // 官網寫「免權利金」:金額就是 0 元;parseMoney 看不懂「免」,這裡直接寫 0
  if (/免權利金/.test(text)) fees.royalty = { raw: "免權利金", min: 0, max: 0, period: "monthly" };
  const total = /(\d+(?:\.\d+)?\s*萬元)加盟專案/.exec(text)?.[1];
  if (total) fees.totalInvestment = parseMoney(total, "once");

  // 加盟專線是手機號碼,不收
  const email = findEmail(text);
  const addressLine = lines.find((line) => findAddress(line) !== null);
  const companyLine = lines.find((line) => /^\S{2,20}有限公司$/.test(line));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email, formUrl: null },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: companyLine ? findCompanyName(companyLine) : null,
    },
  };
};
