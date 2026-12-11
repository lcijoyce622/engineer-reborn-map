/** Snap Fitness(snapfitness)的解析規則:https://www.snapfitness.com/tw/why-franchise-with-snap-fitness */
import { findByText, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const snapfitnessAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟Snap Fitness/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟Snap Fitness」標題" } };
  }

  // 頁面只有全球品牌介紹,沒有台灣的費用、門市數、電話、地址
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
