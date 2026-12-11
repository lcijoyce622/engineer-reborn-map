/** 戰鬥雞(twjdg)的解析規則:https://www.twjdg.com/join.php */
import { findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const twjdgAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟專線)" } };
  }
  const lines = linesOf(doc);
  const hotline = lines.find((line) => /^加盟專線/.test(line));
  const mail = lines.find((line) => /^聯絡信箱/.test(line));
  const line = linksOf(doc).find((link) => /line\.me|lin\.ee/.test(link.href));

  // 加盟專線是手機,findPhone 會丟掉
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: hotline ? findPhone(hotline) : null,
        line: line?.href ?? null,
        email: mail ? findEmail(mail) : null,
        formUrl: null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
