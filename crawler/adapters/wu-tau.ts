/** 悟饕池上飯包(wu-tau)的解析規則:https://www.wu-tau.com/join_features.php */
import { findAddress, findByText, findCompanyName, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const wuTauAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /總公司電話/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「總公司電話」區塊" } };
  }
  const lines = linesOf(doc);
  const hotlineIndex = lines.findIndex((l) => l === "總公司電話");
  const copyright = lines.find((l) => l.includes("版權所有") && l.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(lines[hotlineIndex + 1] ?? ""), line: null, email: null, formUrl: null },
      hqAddress: copyright ? findAddress(copyright) : null,
      companyName: copyright ? findCompanyName(copyright) : null,
    },
  };
};
