/** 長頸鹿美語(giraffe)的費用頁解析規則:https://giraffe.com.tw/%E3%80%8C%E8%87%AA%E5%B7%B1%E5%89%B5%E6%A5%AD%E3%80%8Dvs%E3%80%8C%E5%8A%A0%E7%9B%9F%E3%80%8D%E5%B7%AE%E5%9C%A8%E5%93%AA%EF%BC%9F5-%E5%A4%A7%E9%9D%A2%E5%90%91%E5%AE%8C%E6%95%B4%E6%AF%94%E8%BC%83/ */
import { linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { FeeAdapter } from "../types";

export const giraffeFeePage: FeeAdapter = (html) => {
  const text = linesOf(loadHtml(html)).join("\n");
  const franchiseFee = /首年加盟金為\s*([\d,]+\s*萬元)/.exec(text)?.[1];
  if (!franchiseFee) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「首年加盟金」" } };
  }

  return { status: "ok", value: { fees: { franchiseFee: parseMoney(franchiseFee, "once") }, feeNoteText: null } };
};
