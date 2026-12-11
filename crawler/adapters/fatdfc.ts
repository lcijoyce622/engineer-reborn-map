/** 胖老爹美式炸雞(fatdfc)的解析規則:https://www.fatdfc.com/join */
import { findAddress, findByText, linesOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const fatdfcAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟胖老爹優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟胖老爹優勢」區塊" } };
  }
  const franchiseStores = /(\d+)\s*家加盟門市/.exec(textOf(doc));
  // 總店地址的標籤和地址分在相鄰兩行
  const lines = linesOf(doc);
  const labelAt = lines.findIndex((line) => /總店地址/.test(line));
  const addressLine = labelAt === -1 ? undefined : lines[labelAt + 1];

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: franchiseStores ? Number(franchiseStores[1]) : null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: null,
    },
  };
};
