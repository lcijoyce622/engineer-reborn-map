/** 蕃茄村(tomato-co)的解析規則:https://tomato-co.com.tw/be-allies/ */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const tomatoCoAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加入蕃茄村/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加入蕃茄村」區塊" } };
  }
  const links = linksOf(doc);

  // 「加盟洽詢」電話是手機號碼,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: links.find((link) => link.text === "加盟帳號" && /lin\.ee|line\.me/.test(link.href))?.href ?? null,
        email: null,
        formUrl: links.find((link) => /^(?:國內)?加盟申請$/.test(link.text))?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
