/** 開場看過沒存在瀏覽器(docs/tech-v1.md「狀態」開場) */
export const INTRO_SEEN_KEY = "reborn-map:intro-seen";

/** 清掉「看過」紀錄;瀏覽器擋儲存時(無痕、關掉儲存)當作已清掉,不丟錯 */
export function clearIntroSeen(): void {
  try {
    window.localStorage.removeItem(INTRO_SEEN_KEY);
  } catch {
    // 擋儲存時本來就讀不到紀錄,開場會當作沒看過(技術設計:讀不到就當 unseen)
  }
}

export const INTRO_SEEN_VALUE = "1";

/** 看過開場了嗎;值不是 "1"、或瀏覽器擋儲存讀不到,都當沒看過 */
export function readIntroSeen(): boolean {
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === INTRO_SEEN_VALUE;
  } catch {
    return false;
  }
}

/** 記下看過開場;瀏覽器擋儲存時略過 */
export function markIntroSeen(): void {
  try {
    window.localStorage.setItem(INTRO_SEEN_KEY, INTRO_SEEN_VALUE);
  } catch {
    // 擋儲存:下次還會出現(AC-5)
  }
}
