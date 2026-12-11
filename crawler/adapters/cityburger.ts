/** 城市漢堡(cityburger)的解析規則:https://cityburger.com.tw/join */
import { compactAddress, findAddress, findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const cityburgerAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*Franchise\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟說明標題(Franchise)" } };
  }
  const lines = linesOf(doc);
  const hotline = lines.find((line) => line.startsWith("加盟專線"));
  const addressLine = lines.find((line) => findAddress(compactAddress(line)) !== null);
  const companyLine = lines.find((line) => line.includes("有限公司"));
  const form = linksOf(doc).find((l) => /加盟諮詢表單/.test(l.text));

  // 頁尾信箱被網站加密成「[email protected]」,看不到信箱,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: hotline ? findPhone(hotline) : null, line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: addressLine ? findAddress(compactAddress(addressLine)) : null,
      companyName: companyLine ? findCompanyName(companyLine) : null,
    },
  };
};
