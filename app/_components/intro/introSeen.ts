/** 開場看過沒存在瀏覽器(docs/tech-v1.md「狀態」開場);讀寫由 T-010 加在這裡 */
export const INTRO_SEEN_KEY = "reborn-map:intro-seen";

/** 清掉「看過」紀錄;瀏覽器擋儲存時(無痕、關掉儲存)當作已清掉,不丟錯 */
export function clearIntroSeen(): void {
  try {
    window.localStorage.removeItem(INTRO_SEEN_KEY);
  } catch {
    // 擋儲存時本來就讀不到紀錄,開場會當作沒看過(技術設計:讀不到就當 unseen)
  }
}
