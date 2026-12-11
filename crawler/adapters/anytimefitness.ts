/** Anytime Fitness(anytimefitness)的解析規則:https://franchise-anytimefitnessasia.com/taiwan */
import { findByText, findEmail, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const anytimefitnessAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /合作機會與獲利模式/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「合作機會與獲利模式」區塊" } };
  }
  const line = linksOf(doc).find((link) => LINE_URL.test(link.href));

  // 預約一對一諮詢是行事曆預約連結,不是加盟表單,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: findEmail(textOf(doc)), formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
