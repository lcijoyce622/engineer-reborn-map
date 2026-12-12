/** 開場的狀態(docs/tech-v1.md「狀態 網站,開場」):checking 還沒讀紀錄、unseen 沒看過等畫出來、showing 顯示中、dismissed 看過或已關閉 */
export type IntroStatus = "checking" | "unseen" | "showing" | "dismissed";

/** seen / unseen:讀到紀錄的結果;reveal:地圖畫完該顯示了;dismiss:使用者關掉 */
export type IntroEvent = "seen" | "unseen" | "reveal" | "dismiss";

/** 沒定義的組合回原狀態 */
export function nextIntroStatus(status: IntroStatus, event: IntroEvent): IntroStatus {
  switch (status) {
    case "checking":
      if (event === "seen") return "dismissed";
      if (event === "unseen") return "unseen";
      return status;
    case "unseen":
      return event === "reveal" ? "showing" : status;
    case "showing":
      return event === "dismiss" ? "dismissed" : status;
    case "dismissed":
      return status;
  }
}
