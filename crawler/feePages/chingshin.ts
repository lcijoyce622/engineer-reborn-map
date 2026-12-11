/** 清心福全(chingshin)的費用頁解析規則:https://www.chingshin.tw/qa.php */
import { linesOf, loadHtml } from "../html";
import type { FeeAdapter } from "../types";

export const chingshinFeePage: FeeAdapter = (html) => {
  // 句子以「。」分開;取說明會講解到資金的那一句(前後句有網址和專線電話,不收)
  const sentences = linesOf(loadHtml(html)).flatMap((line) => line.match(/[^。]+。/g) ?? []);
  const note = sentences.find((s) => /加盟說明會/.test(s) && /資金/.test(s));
  if (!note) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到說明會講解資金的那一句" } };
  }

  return { status: "ok", value: { fees: {}, feeNoteText: note.trim() } };
};
