/** 川牛木石亭(chuan-niu)的解析規則:https://www.chuan-niu.com/paper/other_page.php?id=14895 */
import { findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const chuanNiuAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /裝潢暨配備說明/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(裝潢暨配備說明)" } };
  }
  const text = linesOf(doc).join("\n");
  const links = linksOf(doc);

  // 「20-30坪內之裝潢工程」是裝潢範圍,不是店面坪數,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(text),
        line: links.find((link) => /line\.me|lin\.ee/.test(link.href))?.href ?? null,
        email: findEmail(text),
        formUrl: links.find((link) => link.text === "立即洽詢")?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
