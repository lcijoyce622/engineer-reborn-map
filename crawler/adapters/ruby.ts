/** 徐薇英文(ruby)的解析規則:https://www.ruby.com.tw/join_advantage.php */
import { findAddress, findByText, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const rubyAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專線」區塊" } };
  }
  const lines = linesOf(doc);

  const hotline = lines.find((l) => l.startsWith("免費諮詢專線"));
  // 台北總公司底下的地址;台中、高雄是分公司,不收
  const hq = lines.indexOf("台北總公司");
  const area = /總使用坪數\s*(\d+)\s*[~～至-]\s*(\d+)\s*坪/.exec(lines.join("\n"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[2]) } : null,
      briefings: [],
      contacts: { phone: hotline ? findPhone(hotline) : null, line: null, email: null, formUrl: null },
      hqAddress: hq === -1 ? null : findAddress(lines[hq + 1] ?? ""),
      companyName: null,
    },
  };
};
