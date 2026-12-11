/** 小村滷味(xiaocunluwei)的解析規則:https://xiaocunluwei.com/paper/other_page.php?id=9101 */
import { findAddress, findByText, findEmail, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁尾電話是手機號碼,不收;頁面沒有寫金額
export const xiaocunluweiAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^加盟專區$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專區」標題" } };
  }
  const lines = linesOf(doc);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: linksOf(doc).find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: findEmail(lines.join("\n")),
        formUrl: null,
      },
      hqAddress: lines.find((l) => findAddress(l) === l) ?? null,
      companyName: null,
    },
  };
};
