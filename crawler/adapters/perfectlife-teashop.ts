/** 花好月圓(perfectlife-teashop)的解析規則:https://www.perfectlife-teashop.com/franchise/franchise/ */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const perfectlifeTeashopAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /國內加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「國內加盟」標題" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const mail = links.find((l) => l.href.startsWith("mailto:"));

  // LINE 只有短網址(pse.is),看不出是 LINE 連結,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(lines.join(" ")),
        line: null,
        email: mail ? findEmail(mail.href) : null,
        formUrl: links.find((l) => l.text.includes("加盟表單填寫"))?.href ?? null,
      },
      hqAddress: lines.map(findAddress).find((a) => a !== null) ?? null,
      companyName: null,
    },
  };
};
