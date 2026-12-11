/** 滝禾製麵所(longhoramen)的解析規則:https://longhoramen.com/%e5%8a%a0%e7%9b%9f%e8%b3%87%e8%a8%8a/ */
import { findAddress, findByText, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

/** 「<標籤>｜<內容>」的一行,回內容 */
function lineValue(lines: string[], label: string): string | null {
  const line = lines.find((l) => l.replace(/\s/g, "").startsWith(label));
  return line ? line.slice(line.indexOf("｜") + 1).trim() : null;
}

export const longhoramenAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟專線)" } };
  }
  const lines = linesOf(doc);
  // 地址在官網寫成「187 巷 17 弄」,拿掉空格才找得到
  const address = lineValue(lines, "總部");
  const phone = lineValue(lines, "客服電話");

  // 加盟專線是手機號碼,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: phone ? findPhone(phone) : null, line: null, email: null, formUrl: null },
      hqAddress: address ? findAddress(address.replace(/\s/g, "")) : null,
      companyName: null,
    },
  };
};
