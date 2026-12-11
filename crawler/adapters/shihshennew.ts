/** 食神滷味(shihshennew)的解析規則:https://www.shihshennew.com.tw/join.php */
import { findAddress, findByText, findCompanyName, findEmail, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁面內容是圖片,只有頁尾有文字;總部服務專線是手機號碼,不收
export const shihshennewAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^加盟食神/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟食神」選單" } };
  }
  const lines = linesOf(doc);
  const footer = lines.find((l) => l.includes("有限公司")) ?? "";
  const links = linksOf(doc);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: links.find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: findEmail(footer),
        formUrl: links.find((l) => l.text === "加盟諮詢表單")?.href ?? null,
      },
      hqAddress: findAddress(footer),
      companyName: findCompanyName(footer),
    },
  };
};
