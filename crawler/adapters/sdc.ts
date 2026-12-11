/** 吮指王(sdc)的解析規則:https://sdc.net.tw/how-to-franchise */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const sdcAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /標準店/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「標準店」加盟型態區塊" } };
  }
  const lines = linesOf(doc);
  const lineStarting = (label: RegExp) => lines.find((line) => label.test(line));
  const phone = lineStarting(/^電話[：:]/);
  const address = lineStarting(/^地址[：:]/);
  const area = /建議店面坪數[(（]?(\d+(?:\.\d+)?)坪/.exec(lines.join("\n"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[1]) } : null,
      briefings: [],
      contacts: {
        phone: phone ? findPhone(phone) : null,
        line: linksOf(doc).find((l) => /line\.me/.test(l.href))?.href ?? null,
        email: findEmail(textOf(doc)),
        formUrl: null,
      },
      hqAddress: address ? findAddress(address) : null,
      companyName: null,
    },
  };
};
