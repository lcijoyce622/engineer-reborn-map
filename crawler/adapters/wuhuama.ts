/** 五花馬水餃館(wuhuama)的解析規則:https://tw.wuhuama.biz/start-a-business */
import { findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const wuhuamaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業服務專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(創業服務專線)" } };
  }
  const text = textOf(doc);
  const area = /(\d+)\s*[-～~]\s*(\d+)\s*坪/.exec(text);
  const line = linksOf(doc).find((link) => /line\.me\//.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[2]) } : null,
      briefings: [],
      contacts: { phone: findPhone(text), line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: findCompanyName(linesOf(doc).find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
