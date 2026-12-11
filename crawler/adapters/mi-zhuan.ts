/** 米撰雞腿壩王(mi-zhuan)的解析規則:https://www.mi-zhuan.com/edcontent.php?lang=tw&tb=4 */
import { findByText, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const miZhuanAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(創業專線)" } };
  }
  const lines = linesOf(doc);
  const start = lines.findIndex((line) => /創業專線/.test(line));
  // 創業專線的聯絡資訊在標籤後面幾行;專線是手機,findPhone 會丟掉;LINE ID 不是連結,不收
  const block = lines.slice(start, start + 5).join("\n");

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(block), line: null, email: findEmail(block), formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
