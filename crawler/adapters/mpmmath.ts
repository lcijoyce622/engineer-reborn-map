/** MPM數學(mpmmath)的解析規則:https://www.mpmmath.com.tw/index.php/joinus/ */
import { findAddress, findByText, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const mpmmathAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟優勢)" } };
  }
  const lines = linesOf(doc);
  const phoneLine = lines.find((l) => l.startsWith("聯絡電話"));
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
      companyName: null,
    },
  };
};
