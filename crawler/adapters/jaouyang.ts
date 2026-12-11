/** 朝揚補習班(jaouyang)的解析規則:https://www.jaouyang.com/article.php?lang=tw&tb=12&ot=all */
import { findAddress, findByText, findCompanyName, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const jaouyangAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟計畫/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟計畫」區塊" } };
  }
  const lines = linesOf(doc);
  // 頁尾公司資訊:公司名、服務專線(另一支是海外留學,不收)、地址
  const phoneLine = lines.find((l) => l.includes("服務專線"));
  const addressLine = lines.find((l) => l.startsWith("地址"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: phoneLine ? findPhone(phoneLine) : null, line: null, email: null, formUrl: null },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: findCompanyName(lines.find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
