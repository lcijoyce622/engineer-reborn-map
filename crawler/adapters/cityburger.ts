/** 城市漢堡(cityburger)的解析規則:https://cityburger.com.tw/join */
import { compactAddress, findAddress, findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterFees, BrandAdapter } from "../types";

export const cityburgerAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*Franchise\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟說明標題(Franchise)" } };
  }
  const lines = linesOf(doc);
  const hotline = lines.find((line) => line.startsWith("加盟專線"));
  const addressLine = lines.find((line) => findAddress(compactAddress(line)) !== null);
  const companyLine = lines.find((line) => line.includes("有限公司"));
  const form = linksOf(doc).find((l) => /加盟諮詢表單/.test(l.text));
  // 主品牌方案卡:標題「城市漢堡 City Burger」下一行是價格(「109萬 翻轉人生」);其他方案卡(貨櫃店的免權利金)不收
  const mainPlan = lines.indexOf("城市漢堡 City Burger");
  const price = mainPlan >= 0 ? lines[mainPlan + 1] : undefined;
  const fees: AdapterFees = price && /^\d+(?:\.\d+)?\s*萬/.test(price) ? { totalInvestment: parseMoney(price, "once") } : {};

  // 頁尾信箱被網站加密成「[email protected]」,看不到信箱,不收
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: hotline ? findPhone(hotline) : null, line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: addressLine ? findAddress(compactAddress(addressLine)) : null,
      companyName: companyLine ? findCompanyName(companyLine) : null,
    },
  };
};
