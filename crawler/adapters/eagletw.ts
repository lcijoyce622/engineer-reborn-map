/** 弋果兒童美語(eagletw)的解析規則:https://www.eagletw.com/tw/franchising/philosophy */
import { findAddress, findByText, findPhone, labelValue, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const eagletwAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟須知/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟須知」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const links = linksOf(doc);

  const area = /(\d+)\s*至\s*(\d+)\s*坪/.exec(lines.find((l) => l.includes("室內使用坪數")) ?? "");
  const address = labelValue(text, /Add[:：]/);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[2]) } : null,
      briefings: [],
      contacts: {
        phone: findPhone(lines.find((l) => l.includes("Tel")) ?? ""),
        line: links.find((l) => /lin\.ee|line\.me/.test(l.href))?.href ?? null,
        email: null,
        formUrl: links.find((l) => l.text === "我要加盟")?.href ?? null,
      },
      hqAddress: address ? findAddress(address) : null,
      companyName: null,
    },
  };
};
