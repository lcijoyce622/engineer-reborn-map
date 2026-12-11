/** 周師傅燒肉飯(choucook)的解析規則:https://choucook.com/elementor-29816/ */
import { findAddress, findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const choucookAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /立即加盟諮詢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(立即加盟諮詢)" } };
  }
  const lines = linesOf(doc);
  const phone = lines.find((line) => /^電話[:：]/.test(line));
  // 頁尾聯絡資訊獨立一行的地址;信箱被 Cloudflare 擋信保護改寫,頁面上看不到,不收
  const address = lines.find((line) => findAddress(line) === line);
  const form = linksOf(doc).find((link) => /立即加盟諮詢/.test(link.text));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: phone ? findPhone(phone) : null, line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: address ?? null,
      companyName: null,
    },
  };
};
