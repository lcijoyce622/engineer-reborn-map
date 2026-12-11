/** 築間幸福鍋物(jhujian)的解析規則:https://www.jhujian.com.tw/tw/partner */
import { findByText, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁面只在常見問題寫了自有店面的建議坪數;「聯繫」連結是整個集團的聯絡頁,不是加盟表單
export const jhujianAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟介紹/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟介紹」區塊" } };
  }
  const area = linesOf(doc)
    .map((l) => /營業坪數建議為[:：]\s*(\d+(?:\.\d+)?)\s*[-~～－–]\s*(\d+(?:\.\d+)?)\s*坪/.exec(l))
    .find((m) => m !== null);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[2]) } : null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
