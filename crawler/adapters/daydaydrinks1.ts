/** 日日裝茶(daydaydrinks1)的解析規則:https://daydaydrinks1.com/affiliate/ */
import { findByText, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const daydaydrinks1Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /AFFILIATE PROCESS/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「AFFILIATE PROCESS」加盟區塊" } };
  }

  // 頁面只有流程說明,沒有費用、電話、地址;聯絡表單在頁面內沒有網址:回全空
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
