/** 上宇林(shangyulin)的解析規則:https://www.shangyulin.com.tw/franchise */
import { findAddress, findByText, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const shangyulinAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線|加盟申請表/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟專線)" } };
  }
  const lines = linesOf(doc);
  const hotline = lines.find((l) => l.includes("加盟專線"));

  // 加盟申請表是頁面內的表單,沒有網址
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(hotline ?? "") ?? findPhone(lines.join(" ")), line: null, email: null, formUrl: null },
      hqAddress: lines.map(findAddress).find((a) => a !== null) ?? null,
      companyName: null,
    },
  };
};
