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
  shell: {
    siteName: "失業轉生地圖",
    siteNameShort: "轉生地圖",
    navLabel: "頁面切換",
    tabsLabel: "手機分頁",
    navMap: "地圖",
    navList: "清單",
    navAbout: "關於",
    aboutLink: "關於／免責聲明",
    dataUpdated: "資料更新:",
    replayIntro: "重看開場",
    osmCredit: "© OpenStreetMap 貢獻者",
    sourceCode: "GitHub 原始碼",
  },
  about: {
    pageTitle: "關於與免責聲明｜軟體工程師失業轉生地圖",
    title: "關於這個網站",
    whatTitle: "這個網站在做什麼",
    whatBody:
      "把台灣開放加盟的品牌放上地圖和清單,加盟金、總投資、門市數一次看完,還能用轉生職業和資金門檻篩選。給被 AI 取代、正在想要不要轉職開店的工程師參考。",
    dataTitle: "資料怎麼來",
    dataBody:
      "程式定期到各品牌官網的加盟專區整理公開資訊,再重新產生網站。某個品牌這次抓不到時,保留上一次的資料並標示可能過時。每個品牌都附來源網址和抓取日期;網站上的「資料更新」是整份資料最後整理的日期。",
    disclaimerTitle: "免責聲明",
    disclaimer: "僅整理公開資訊,不構成投資建議,實際條件以品牌公布為準。",
    sourcesTitle: "資料來源",
    sourceBrand: "品牌官網加盟專區:加盟金、保證金、總投資、門市數、說明會等條件。",
    sourceGov: "政府資料開放平臺「公司登記基本資料」:公司名稱、統一編號、總部地址(政府資料開放授權條款)。",
    sourceGovLink: "查看資料集",
    sourceOsm: "OpenStreetMap:地圖底圖和地址轉座標。",
  },
};
