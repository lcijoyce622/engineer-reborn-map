import type { ThemeCopy } from "../types";

// 梗文案原文見 docs/humor.md、docs/product.md「畫面狀態」
export const copy: ThemeCopy = {
  intro: {
    label: "系統提示",
    title: "你已被 AI 取代。",
    body: "是否接受轉生?",
    accept: "是",
    skip: "略過",
  },
  loading: ["正在把你的履歷餵給 AI…", "正在跟 AI 搶最後一個職缺…"],
  empty: {
    body: "這個條件下連一間店都沒有。你可能是開拓者,或條件太嚴格了。",
    action: "清除篩選",
  },
  mapError: {
    body: "地圖暫時打不開(在我的電腦上是可以跑的)。先用清單看看?",
    toList: "改看清單",
    retry: "重新載入",
  },
  notFound: { body: "此頁面已被 AI 優化掉了。", action: "回到地圖" },
  offline: { body: "連 AI 也沒網路,你們暫時平等了。" },
  ui: { close: "關閉", expand: "展開", collapse: "收起" },
};
