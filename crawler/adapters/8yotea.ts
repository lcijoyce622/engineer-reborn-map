/** 八曜和茶(8yotea)的解析規則:https://8yotea.com/affiliate-area/ */
import { findByText, findCompanyName, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const brand8yoteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /成為八曜夥伴的資格條件/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「成為八曜夥伴的資格條件」區塊" } };
  }
  const text = textOf(doc);
  const area = /最少\s*(\d+(?:\.\d+)?)\s*坪/.exec(text);
  const line = linksOf(doc).find((link) => /^https:\/\/line\.me\//.test(link.href));
  // 公司名只在網頁標題(「八曜和茶│八曜國際有限公司」)
  const title = findByText(doc, /有限公司/);

  // 加盟基本費用是圖片,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: title ? findCompanyName(textOf(title)) : null,
    },
  };
};
