/** 天心坊湯包(tianxinfang)的解析規則:https://tianxinfang.tw/franchise/ */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const tianxinfangAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業加盟方案/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「創業加盟方案」區塊" } };
  }
  const lines = linesOf(doc);

  // 三種店型各寫一個價格;取一般店面的方案價(含招牌、設備、技術指導、教育訓練)
  const fees: AdapterOutput["fees"] = {};
  const plan = lines.indexOf("一般店面");
  const price = plan === -1 ? undefined : lines[plan + 1];
  if (price && /\d/.test(price)) fees.totalInvestment = parseMoney(price, "once");

  // 頁尾的公司資訊:公司名、地址、電話、email 各一行
  const company = lines.findIndex((l) => l.endsWith("有限公司"));
  const hqLine = company === -1 ? undefined : lines[company + 1];
  const hotline = lines.find((l) => l.includes("免費專線")) ?? "";
  const line = linksOf(doc).find((link) => /lin\.ee\//.test(link.href));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(hotline),
        line: line?.href ?? null,
        email: findEmail(lines.find((l) => l.includes("@")) ?? ""),
        formUrl: null,
      },
      hqAddress: hqLine ? findAddress(hqLine) : null,
      companyName: company === -1 ? null : findCompanyName(lines[company]),
    },
  };
};
