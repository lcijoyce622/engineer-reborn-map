/** 衣潔(eje)的解析規則:https://www.eje.com.tw/join.html */
import { compactAddress, findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const ejeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  const header = findByText(doc, /加盟總部/);
  if (!header) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟總部」區塊" } };
  }
  const lines = linesOf(doc);
  const hotline = lines.find((line) => line.includes("歡迎來電洽詢"));
  // 內文和頁尾各有一個信箱,收頁尾「加盟總部」底下 E-mail 那個
  const emailLine = lines.find((line) => /^E-mail\s*[:：]/i.test(line));
  const addressLine = lines.find((line) => findAddress(compactAddress(line)) !== null);
  const companyLine = lines.find((line) => line.includes("加盟總部") && line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: hotline ? findPhone(hotline) : null,
        line: null,
        email: emailLine ? findEmail(emailLine) : null,
        formUrl: null,
      },
      hqAddress: addressLine ? findAddress(compactAddress(addressLine)) : null,
      companyName: companyLine ? findCompanyName(companyLine) : null,
    },
  };
};
