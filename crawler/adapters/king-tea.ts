/** 國王的茶(king-tea)的解析規則:https://www.king-tea.com/Info/200.html?l1=9008 */
import { findAddress, findByText, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const kingTeaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟優勢」標題" } };
  }

  // 電話是手機號碼不收;LINE 連結是分享網頁用的,不是官方帳號,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: linesOf(doc).map(findAddress).find((a) => a !== null) ?? null,
      companyName: null,
    },
  };
};
