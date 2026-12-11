/** ikiwi趣味果飲(ikiwi-tea)的解析規則:https://www.ikiwi-tea.com/join.php */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const ikiwiTeaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業專區/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「創業專區」標題" } };
  }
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
        line: links.find((l) => /^https?:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: null,
        formUrl: links.find((l) => l.text === "加盟申請")?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
