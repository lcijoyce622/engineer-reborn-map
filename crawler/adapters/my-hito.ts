/** 喜得炭火燒三明治(my-hito)的解析規則:https://my-hito.com.tw/join-desc/ */
import { findByText, findPhone, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const myHitoAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /立即加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「立即加盟」區塊" } };
  }
  const links = linksOf(doc);
  const hotline = links.find((link) => link.text.startsWith("加盟專線"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: hotline ? findPhone(hotline.text) : null,
        line: links.find((link) => link.text === "LINE")?.href ?? null,
        email: null,
        formUrl: links.find((link) => link.text === "立即加盟")?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
