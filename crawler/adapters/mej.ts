/** 美衣潔(mej)的解析規則:https://mej.com.tw/ */
import { findAddress, findByText, findCompanyName, findEmail, linesOf, linksOf, loadHtml } from "../html";
import { free, parseMoney } from "../money";
import type { BrandAdapter } from "../types";

const FITOUT = /設備＋裝潢\s*([^，。]+)/;

/** 「<標籤> <內容>」的一行,回內容 */
function lineValue(lines: string[], label: string): string | null {
  const line = lines.find((l) => l.startsWith(label));
  return line ? line.slice(label.length).trim() : null;
}

export const mejAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線|加盟總部/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟專線)" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  const fitout = FITOUT.exec(text)?.[1];
  const email = lineValue(lines, "加盟信箱");
  const address = lineValue(lines, "加盟總部");
  const line = linksOf(doc).find((link) => /^https:\/\/lin\.ee\//.test(link.href));

  // 加盟專線是手機號碼,不收
  return {
    status: "ok",
    value: {
      fees: {
        ...(/免加盟金/.test(text) ? { franchiseFee: free("免加盟金", "once") } : {}),
        ...(/免權利金/.test(text) ? { royalty: free("免權利金", "monthly") } : {}),
        ...(fitout ? { fitout: parseMoney(fitout, "once") } : {}),
      },
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: email ? findEmail(email) : null, formUrl: null },
      hqAddress: address ? findAddress(address) : null,
      companyName: findCompanyName(lines.find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
