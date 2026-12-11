/** 快洗可得自助洗衣(speedy-laundry)的解析規則:https://www.speedy-laundry.com/custom.html */
import { findByText, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁面只寫了立地條件的店面坪數
export const speedyLaundryAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟的優點/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟的優點」區塊" } };
  }
  const area = linesOf(doc)
    .map((l) => /店面坪數約\s*(\d+(?:\.\d+)?)\s*坪以上/.exec(l))
    .find((m) => m !== null);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
