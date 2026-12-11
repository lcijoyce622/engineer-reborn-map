/** 葛洛莉SPA(gloryspa)的解析規則:https://www.gloryspa.com.tw/pages/join */
import { findAddress, findByText, findEmail, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const gloryspaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /合作簡要流程/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(合作簡要流程)" } };
  }
  const lines = linesOf(doc);
  const mail = lines.find((line) => /郵件聯繫/.test(line));
  const address = lines.find((line) => /^地址[:：]/.test(line));

  // 0800 是客服專線,不是加盟專線,不收;「21 家門市」沒分直營加盟,店數留空;集團歷程列了好幾家公司,不確定哪家是加盟總部,公司名不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: mail ? findEmail(mail) : null, formUrl: null },
      hqAddress: address ? findAddress(address) : null,
      companyName: null,
    },
  };
};
