/** 衣潔(eje)的費用頁解析規則:https://www.eje.com.tw/entrepreneurship.html */
import { linesOf, loadHtml } from "../html";
import type { FeeAdapter } from "../types";

export const ejeFeePage: FeeAdapter = (html) => {
  // 只取「歡迎來電或來信洽詢。」這一句;同段後面的專員面洽說明不收
  const sentences = linesOf(loadHtml(html)).flatMap((line) => line.match(/[^。]+。/g) ?? []);
  const note = sentences.find((s) => /^歡迎來電或來信洽詢。$/.test(s.trim()));
  if (!note) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「歡迎來電或來信洽詢」" } };
  }

  return { status: "ok", value: { fees: {}, feeNoteText: note.trim() } };
};
