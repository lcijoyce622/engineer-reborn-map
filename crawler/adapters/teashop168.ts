/** 喫茶小舖(teashop168)的解析規則:https://www.teashop168.com.tw/affiliate/ */
import { findAddress, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const teashop168Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  const links = linksOf(doc);
  const form = links.find((l) => l.text.includes("加盟開店申請"));
  if (!form) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟開店申請」連結" } };
  }
  const lines = linesOf(doc);
  const footer = lines.filter((l) => !/^(?:Follow Us|加盟|常見)/.test(l));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(lines.find((l) => /^Tel\./.test(l)) ?? ""),
        line: links.find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: null,
        formUrl: form.href,
      },
      hqAddress: footer.map(findAddress).find((a) => a !== null) ?? null,
      companyName: findCompanyName(lines.find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
