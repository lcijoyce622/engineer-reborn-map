/** 養鍋石頭涮涮鍋(yangguo)的解析規則:https://www.yangguo.com.tw/franchise */
import { findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const yangguoAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /理想\s*加盟條件/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「理想加盟條件」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const links = linksOf(doc);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(text),
        line: links.find((l) => /^https:\/\/(?:page\.)?line\.me\//.test(l.href))?.href ?? null,
        email: findEmail(text),
        formUrl: links.find((l) => l.text === "加入養鍋")?.href ?? null,
      },
      hqAddress: null,
      companyName: findCompanyName(lines.find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
