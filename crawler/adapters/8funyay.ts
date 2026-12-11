/** 八方悅鍋物(8funyay)的解析規則:https://8funyay.com/join-us/ */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

/** 標題那一行的下一行 */
function lineAfter(lines: string[], title: RegExp): string {
  const index = lines.findIndex((l) => title.test(l));
  return index === -1 ? "" : (lines[index + 1] ?? "");
}

export const brand8funyayAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^加盟總部$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟總部」區塊" } };
  }
  const lines = linesOf(doc);
  const contact = lineAfter(lines, /^電話聯繫/);

  // 加盟總部寫兩家公司,取第一家
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(contact), line: null, email: findEmail(lineAfter(lines, /^Email/)), formUrl: null },
      hqAddress: findAddress(contact),
      companyName: findCompanyName(lineAfter(lines, /^加盟總部$/)),
    },
  };
};
