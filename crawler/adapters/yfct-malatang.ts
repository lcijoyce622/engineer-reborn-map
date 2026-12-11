/** 一飛沖天麻辣燙(yfct-malatang)的解析規則:https://yfct-malatang.com/paper/other_select_index.php?title_id=15495&group_id=1222 */
import { findAddress, findByText, findEmail, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const yfctMalatangAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /優勢一/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(優勢一)" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const address = lines.map((l) => findAddress(l)).find((a) => a !== null) ?? null;

  // 頁尾的電話是手機號碼,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: links.find((l) => /line\.me/.test(l.href))?.href ?? null,
        email: findEmail(lines.join("\n")),
        formUrl: links.find((l) => l.text === "加盟申請")?.href ?? null,
      },
      hqAddress: address,
      companyName: null,
    },
  };
};
