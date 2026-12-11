/** 滿大碗滷味(full-food)的解析規則:https://www.full-food.com.tw/join.php */
import { findByText, findEmail, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 加盟專線是手機號碼,不收;地址寫的是示範門市,不是總部,不收
export const fullFoodAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專線」區塊" } };
  }
  const emailLine = linesOf(doc).find((l) => /^E-?Mail[:：]/i.test(l));
  const form = linksOf(doc).find((link) => link.text === "加盟洽詢");

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: emailLine ? findEmail(emailLine) : null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
