/** T4清茶達人(t4)的解析規則:https://www.t4.com.tw/franchising1.php */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const t4Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟說明\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟說明」區塊" } };
  }
  const lines = linesOf(doc);
  // 加盟專線寫的是手機,findPhone 會丟掉
  const phone = lines.find((l) => l.startsWith("加盟專線"));
  const email = lines.find((l) => l.startsWith("加盟信箱"));
  const address = lines.find((l) => l.startsWith("聯絡地址"));
  const form = linksOf(doc).find((link) => /填寫台灣加盟諮詢表/.test(link.text));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phone ? findPhone(phone) : null,
        line: null,
        email: email ? findEmail(email) : null,
        formUrl: form?.href ?? null,
      },
      hqAddress: address ? findAddress(address) : null,
      companyName: null,
    },
  };
};
