/** 茶的魔手(teamagichand)的解析規則:https://www.teamagichand.com.tw/franchisee/ */
import { findByText, findEmail, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const teamagichandAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟流程/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟流程」區塊" } };
  }

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: null,
        email: findEmail(textOf(doc)),
        formUrl: linksOf(doc).find((l) => /加盟諮詢表單/.test(l.text))?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
