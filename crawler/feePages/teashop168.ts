/** 喫茶小舖(teashop168)的費用頁解析規則:https://www.teashop168.com.tw/affiliate/index.php?index_id=35 */
import { linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { FeeAdapter } from "../types";

export const teashop168FeePage: FeeAdapter = (html) => {
  const lines = linesOf(loadHtml(html));
  const question = lines.findIndex((l) => /請問加盟金是多少/.test(l));
  if (question === -1) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到 Q&A「請問加盟金是多少」" } };
  }
  // 答案的第 1 點是金額,第 2 點寫明含教育訓練、裝修、設備:所以這個金額是總投資
  const answer = lines.slice(question + 1, question + 5);
  const amount = answer.map((l) => /^1\.\s*(\d+\s*萬起)/.exec(l)?.[1]).find((m) => m !== undefined);
  const includesFitout = answer.some((l) => /^2\.\s*費用包含.*裝修/.test(l));
  if (!amount || !includesFitout) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "「請問加盟金是多少」的答案不是預期的格式" } };
  }

  return { status: "ok", value: { fees: { totalInvestment: parseMoney(amount, "once") }, feeNoteText: null } };
};
