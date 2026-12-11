/** 芝麻街美語(sesamevillage)的解析規則:https://www.sesamevillage.tw/join.html */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const sesamevillageAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟優勢)" } };
  }
  const lines = linesOf(doc);
  // 頁尾一行寫完「地址、服務專線、聯絡信箱」
  const footer = lines.find((l) => l.startsWith("地址")) ?? "";
  const consult = linksOf(doc).find((link) => link.text === "加盟諮詢");

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(footer), line: null, email: findEmail(footer), formUrl: consult?.href ?? null },
      hqAddress: findAddress(footer),
      companyName: findCompanyName(lines.find((l) => l.includes("版權所有")) ?? ""),
    },
  };
};
