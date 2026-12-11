/** 頂呱呱(tkkinc)的解析規則:https://www.tkkinc.com.tw/QA.html */
import { findByText, findEmail, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const tkkincAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /請問頂呱呱有開放加盟嗎/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「請問頂呱呱有開放加盟嗎」問答" } };
  }
  // 只收「品牌加盟專線」那一句的 email;客服信箱、客服電話、外帶專線不是加盟窗口
  const email = linesOf(doc).find((l) => l.includes("品牌加盟專線"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: email ? findEmail(email) : null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
