/** 鶴茶樓(hechaloutea)的解析規則:https://hechaloutea.com.tw/franchisee/ */
import { findByText, findEmail, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const hechalouteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟官方LINE|加盟申請/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟官方LINE)" } };
  }
  const links = linksOf(doc);
  // 合作來信的第一個 mailto 是官方信箱(第二個是行銷)
  const mail = links.find((l) => l.href.startsWith("mailto:"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: links.find((l) => l.text.includes("加盟官方LINE"))?.href ?? null,
        email: mail ? findEmail(mail.href) : null,
        formUrl: links.find((l) => l.text.includes("台灣加盟申請"))?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
