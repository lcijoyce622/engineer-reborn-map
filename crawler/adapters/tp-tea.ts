/** 茶湯會 TP TEA(tp-tea)的解析規則:https://tw.tp-tea.com/join/ */
import { findAddress, findByText, findPhone, linesOf, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const tpTeaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /代理資格說明/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「代理資格說明」區塊" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const area = /自租或自用店面\s*(\d+(?:\.\d+)?)\s*[-~～]\s*(\d+(?:\.\d+)?)\s*坪/.exec(textOf(doc));
  // 頁尾有總機和加盟/客服專線兩支電話,收加盟專線
  const phone = lines.find((l) => /加盟.*專線/.test(l));
  const address = lines.find((l) => l.startsWith("地址"));
  const line = links.find((link) => /^https:\/\/(?:line\.me|lin\.ee|line\.naver\.jp)\//.test(link.href));
  const form = links.find((link) => /加盟申請書/.test(link.text));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[2]) } : null,
      briefings: [],
      contacts: { phone: phone ? findPhone(phone) : null, line: line?.href ?? null, email: null, formUrl: form?.href ?? null },
      hqAddress: address ? findAddress(address.replace(/^地址/, "")) : null,
      companyName: null,
    },
  };
};
