/** 衣樂洗(yilexilaundry)的解析規則:https://www.yilexilaundry.com.tw/join/ */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const yilexilaundryAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟資訊/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟資訊)" } };
  }
  const lines = linesOf(doc);

  // 「Contact Info」第一組是高雄總店的地址和電話;後面是各區聯絡處,不收
  const start = lines.indexOf("Contact Info");
  const first = start === -1 ? [] : lines.slice(start + 1, start + 3);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(first.join("\n")), line: null, email: findEmail(lines.join("\n")), formUrl: null },
      hqAddress: first.length > 0 ? findAddress(first[0]) : null,
      companyName: findCompanyName(lines.find((l) => l.includes("Copyright")) ?? ""),
    },
  };
};
