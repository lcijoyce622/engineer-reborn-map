/** 寒聚精緻鍋物(hanju)的解析規則:https://www.hanju.tw/pages/%E5%AF%92%E8%81%9A%E9%A4%90%E9%A3%B2%E9%9B%86%E5%9C%98-copy */
import { findAddress, findByText, findEmail, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 加盟內容要執行 JavaScript 才會出現,只讀得到頁尾;頁尾電話寫「客服專線」,不是加盟電話,不收
export const hanjuAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟常見問題/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟常見問題」區塊" } };
  }
  const lines = linesOf(doc);
  const emailLine = lines.find((l) => /^信箱[:：]/.test(l));
  const addressLine = lines.find((l) => /^地址[:：]/.test(l));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: emailLine ? findEmail(emailLine) : null, formUrl: null },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: null,
    },
  };
};
