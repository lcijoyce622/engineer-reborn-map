/** 愛美語(hellomosaandnasa)的解析規則:https://www.hellomosaandnasa.com/website/franchise */
import { findAddress, findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const hellomosaandnasaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專線」區塊" } };
  }
  const lines = linesOf(doc);

  const hotline = lines.indexOf("加盟專線");
  const hq = lines.findIndex((l) => /有限公司\s*總部/.test(l));
  // 總部名稱後面幾行有地址;地址前面有郵遞區號(807),先去掉再找
  const nearby = hq === -1 ? "" : lines.slice(hq, hq + 4).join("\n").replace(/(?<!\d)\d{3,6}(?=[一-鿿]{2,3}[市縣])/, "");
  const address = findAddress(nearby);
  const line = linksOf(doc).find((link) => link.text.includes("官方Line"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: hotline === -1 ? null : findPhone(lines[hotline + 1] ?? ""),
        line: line?.href ?? null,
        email: null,
        formUrl: null,
      },
      hqAddress: address,
      companyName: hq === -1 ? null : findCompanyName(lines[hq]),
    },
  };
};
