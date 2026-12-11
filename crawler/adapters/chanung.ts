/** 水巷茶弄(chanung)的解析規則:https://www.chanung.com.tw/service */
import { findAddress, findByText, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const chanungAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /國內加盟|加盟申請書/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「國內加盟」區塊" } };
  }
  const footer = linesOf(doc).find((l) => l.startsWith("ADD.")) ?? "";
  // 地址前面有「ADD.」,先去掉再找;加盟申請書是 Word 檔,不當表單
  const address = footer.replace(/^ADD\.\s*/, "").split("|")[0];

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(footer), line: null, email: findEmail(footer), formUrl: null },
      hqAddress: findAddress(address),
      companyName: null,
    },
  };
};
