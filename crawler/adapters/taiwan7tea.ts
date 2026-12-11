/** 七盞茶(taiwan7tea)的解析規則:https://www.taiwan7tea.com.tw/eforms.php?lang=tw&tb=1 */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const taiwan7teaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  const links = linksOf(doc);
  const form = links.find((l) => l.text.includes("加盟七盞茶"));
  if (!findByText(doc, /加盟專區/) || !form) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟專區或「加盟七盞茶」連結" } };
  }
  const lines = linesOf(doc);
  const mail = links.find((l) => l.href.startsWith("mailto:"));
  const line = links.find((l) => /^https:\/\/page\.line\.me\//.test(l.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(lines.join(" ")),
        line: line?.href ?? null,
        email: mail ? findEmail(mail.href) : null,
        formUrl: form.href,
      },
      hqAddress: lines.map(findAddress).find((a) => a !== null) ?? null,
      companyName: null,
    },
  };
};
