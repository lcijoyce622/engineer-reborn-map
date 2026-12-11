/** 悟饕池上飯包(wu-tau)的費用頁解析規則:https://www.wu-tau.com/join_type.php */
import { findByText, loadHtml, textOf } from "../html";
import type { FeeAdapter } from "../types";

export const wuTauFeePage: FeeAdapter = (html) => {
  // 「投資金額 /」是標籤、後面的文字在同一個 li;取整個 li
  const label = findByText(loadHtml(html), /^\s*投資金額\s*\/\s*$/);
  const note = label?.parent ? textOf(label.parent) : "";
  if (!/^投資金額\s*\/\s*請洽/.test(note)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「投資金額 請洽各區服務人員」" } };
  }

  return { status: "ok", value: { fees: {}, feeNoteText: note } };
};
