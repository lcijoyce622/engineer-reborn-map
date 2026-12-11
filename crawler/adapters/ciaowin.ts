/** 潮味決(ciaowin)的解析規則:https://www.ciaowin.com/about2/17 */
import { findByText, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const ciaowinAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  const hotline = findByText(doc, /總部聯絡電話/);
  if (!hotline) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「總部聯絡電話」" } };
  }
  const links = linksOf(doc);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(textOf(hotline)),
        line: links.find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: null,
        formUrl: links.find((l) => l.text === "創業諮詢")?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
