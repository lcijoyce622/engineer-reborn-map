import { describe, expect, test } from "vitest";
import { wuhuamaAdapter } from "../../crawler/adapters/wuhuama";
import { tunjiangAdapter } from "../../crawler/adapters/tunjiang";
import { hochia203Adapter } from "../../crawler/adapters/hochia203";
import { onewontonAdapter } from "../../crawler/adapters/onewonton";
import { tianxinfangAdapter } from "../../crawler/adapters/tianxinfang";
import { shiyicageAdapter } from "../../crawler/adapters/shiyicage";
import { baoximantouAdapter } from "../../crawler/adapters/baoximantou";
import { longhoramenAdapter } from "../../crawler/adapters/longhoramen";
import { oninoodle68Adapter } from "../../crawler/adapters/oninoodle68";
import { taijaiochinAdapter } from "../../crawler/adapters/taijaiochin";
import { maodaxianAdapter } from "../../crawler/adapters/maodaxian";
import { hungChuAdapter } from "../../crawler/adapters/hung-chu";
import { blackballAdapter } from "../../crawler/adapters/blackball";
import { iceunaAdapter } from "../../crawler/adapters/iceuna";
import { charmyfoodAdapter } from "../../crawler/adapters/charmyfood";
import { dongchengMenAdapter } from "../../crawler/adapters/dongcheng-men";
import type { BrandAdapter } from "../../crawler/types";
import wuhuamaHtml from "../fixtures/crawler/wuhuama.html?raw";
import tunjiangHtml from "../fixtures/crawler/tunjiang.html?raw";
import hochia203Html from "../fixtures/crawler/hochia203.html?raw";
import onewontonHtml from "../fixtures/crawler/onewonton.html?raw";
import tianxinfangHtml from "../fixtures/crawler/tianxinfang.html?raw";
import shiyicageHtml from "../fixtures/crawler/shiyicage.html?raw";
import baoximantouHtml from "../fixtures/crawler/baoximantou.html?raw";
import longhoramenHtml from "../fixtures/crawler/longhoramen.html?raw";
import oninoodle68Html from "../fixtures/crawler/oninoodle68.html?raw";
import taijaiochinHtml from "../fixtures/crawler/taijaiochin.html?raw";
import maodaxianHtml from "../fixtures/crawler/maodaxian.html?raw";
import hungChuHtml from "../fixtures/crawler/hung-chu.html?raw";
import blackballHtml from "../fixtures/crawler/blackball.html?raw";
import iceunaHtml from "../fixtures/crawler/iceuna.html?raw";
import charmyfoodHtml from "../fixtures/crawler/charmyfood.html?raw";
import dongchengMenHtml from "../fixtures/crawler/dongcheng-men.html?raw";
import { ADAPTER_CONTEXT } from "./crawler-helpers";

// 片段裡的手機號碼已換成這個假號碼;結果裡不能出現
const FAKE_MOBILE = "0900000000";

const NO_CONTACTS = { phone: null, line: null, email: null, formUrl: null };
const NO_STORES = { direct: null, franchise: null };

/** 官網沒有的欄位照型別給空值 */
const EMPTY = {
  fees: {},
  storeCount: NO_STORES,
  areaPing: null,
  briefings: [],
  contacts: NO_CONTACTS,
  hqAddress: null,
  companyName: null,
};

function parse(adapter: BrandAdapter, html: string) {
  const result = adapter(html, ADAPTER_CONTEXT);
  if (result.status !== "ok") throw new Error(`解析失敗:${result.error.message}`);
  return result.value;
}

describe("UNIT-05 解析規則(第 c8 批 16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 wuhuama 0800 專線、LINE、店面坪數範圍、公司名", () => {
    expect(parse(wuhuamaAdapter, wuhuamaHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 35, max: 50 },
      contacts: { phone: "0800-300-883", line: "https://line.me/R/ti/p/%40zrb6089i", email: null, formUrl: null },
      companyName: "五花馬國際行銷股份有限公司",
    });
  });

  test("UNIT-05 tunjiang 全台客服電話、email、立即加盟連結(相對網址照原樣)、公司名", () => {
    expect(parse(tunjiangAdapter, tunjiangHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "07-799-8999", line: null, email: "jingbingqiye@gmail.com", formUrl: "contact.php" },
      companyName: "京秉企業有限公司",
    });
  });

  test("UNIT-05 hochia203 加盟專線、加盟表單、頁尾公司地址、公司名", () => {
    expect(parse(hochia203Adapter, hochia203Html)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "02-2222-8659",
        line: null,
        email: null,
        formUrl:
          "https://docs.google.com/forms/d/e/1FAIpQLSdgP0mNWYI83dl5UI6gpRwEGzmLCoMBeecU6v04j4bsH6w_gA/viewform",
      },
      hqAddress: "新北市中和區立德街98巷91號",
      companyName: "人可餐飲股份有限公司",
    });
  });

  test("UNIT-05 onewonton 只有立即洽詢加盟的表單連結", () => {
    expect(parse(onewontonAdapter, onewontonHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, formUrl: "https://forms.gle/DgmDkjV1TYjSaJum8" },
    });
  });

  test("UNIT-05 tianxinfang 三種店型取一般店面的加盟方案價、免費專線、LINE、email、公司地址、公司名", () => {
    expect(parse(tianxinfangAdapter, tianxinfangHtml)).toEqual({
      ...EMPTY,
      fees: { totalInvestment: { raw: "NT$388,000", min: 388000, max: 388000, period: "once" } },
      contacts: { phone: "0800-500-002", line: "https://lin.ee/r8Wf0kY", email: "info@tianxinfang.tw", formUrl: null },
      hqAddress: "高雄市橋頭區甲昌路225號",
      companyName: "箔金食品有限公司",
    });
  });

  test("UNIT-05 shiyicage 頁面只有手機號碼,不收,結果全空", () => {
    const value = parse(shiyicageAdapter, shiyicageHtml);
    expect(value).toEqual(EMPTY);
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 baoximantou 只有頁尾公司名;聯絡只有 Facebook,不收", () => {
    expect(parse(baoximantouAdapter, baoximantouHtml)).toEqual({
      ...EMPTY,
      companyName: "穀旺股份有限公司",
      feeNoteText: "加盟方案、費用與合作條件，以品牌正式回覆為準。",
    });
  });

  test("UNIT-05 longhoramen 總部地址(去掉空格)、客服電話;加盟專線是手機、門市電話不收", () => {
    const value = parse(longhoramenAdapter, longhoramenHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "04-2496-0836" },
      hqAddress: "台中市大里區西湖路187巷17弄61-8號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 oninoodle68 說明會(年份沒寫:抓取日 2026-12-10,9/12 已過 60 天以上,算 2027)、LINE;加盟專線是手機不收", () => {
    const value = parse(oninoodle68Adapter, oninoodle68Html);
    expect(value).toEqual({
      ...EMPTY,
      briefings: [{ date: "2027-09-12", place: "新莊區五工路70號3樓", url: null }],
      contacts: { ...NO_CONTACTS, line: "https://line.me/R/ti/p/@oni6868" },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 taijaiochin 餐車基本款(加盟金、設備、總費用)、加盟專線、email、LINE、加盟表單、頁尾地址", () => {
    expect(parse(taijaiochinAdapter, taijaiochinHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "3萬", min: 30000, max: 30000, period: "once" },
        fitout: { raw: "16.8萬", min: 168000, max: 168000, period: "once" },
        totalInvestment: { raw: "19.8 萬", min: 198000, max: 198000, period: "once" },
      },
      contacts: {
        phone: "0800-662-302",
        line: "https://line.me/ti/p/~@wwb3472w",
        email: "haokaifood@gmail.com",
        formUrl: "https://www.taijaiochin.com/paper/contact_index.php?title_id=8031",
      },
      hqAddress: "高雄市仁武區鳳仁路77-4號",
    });
  });

  test("UNIT-05 maodaxian 加盟表單、LINE", () => {
    expect(parse(maodaxianAdapter, maodaxianHtml)).toEqual({
      ...EMPTY,
      contacts: {
        ...NO_CONTACTS,
        line: "https://lin.ee/mDJp5EH",
        formUrl:
          "https://docs.google.com/forms/d/e/1FAIpQLSdcYKoClAevc_GxhuwLovh7ckHm1ovHVL4qnhV8v9FTM1NWQA/viewform",
      },
    });
  });

  test("UNIT-05 hung-chu 免權利金、二春外超值方案 138 萬、二春外的加盟表單、LINE、email;電話是手機不收", () => {
    const value = parse(hungChuAdapter, hungChuHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        royalty: { raw: "免權利金", min: 0, max: 0, period: "monthly" },
        fitout: { raw: "138萬", min: 1380000, max: 1380000, period: "once" },
      },
      contacts: {
        phone: null,
        line: "https://line.me/ti/p/@139ddgzh",
        email: "hungchu.food@gmail.com",
        formUrl: "https://docs.google.com/forms/d/1G-5jXbMr9RrjRUQ32SATzN9xZ7HXbhmf1ysugClr9G8/edit?usp=drive_open",
      },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 blackball 門市街邊店(加盟金、設備加裝修只留原文、坪數)、申請表單、聯絡資訊、公司名", () => {
    expect(parse(blackballAdapter, blackballHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "$200,000元", min: 200000, max: 200000, period: "once" },
        fitout: { raw: "設備金額$800,000元;裝修金額$700,000元", min: null, max: null, period: "once" },
      },
      areaPing: { min: 25, max: 35 },
      contacts: {
        phone: "02-2208-2299",
        line: null,
        email: "Blackball@blackball.com.tw",
        formUrl:
          "https://docs.google.com/forms/d/e/1FAIpQLSedZ9M4Tq-7kAmL97NMbU0_u9rWBh3B9ptEcxnAGQ0nfyYhIQ/viewform",
      },
      hqAddress: "新北市新莊區新樹路387巷11號",
      companyName: "黑堂有限公司",
    });
  });

  test("UNIT-05 iceuna 無須保證金算 0 元、頁尾電話(886 開頭換成 06-)、email、加盟代理諮詢連結;總店地址不收", () => {
    expect(parse(iceunaAdapter, iceunaHtml)).toEqual({
      ...EMPTY,
      fees: { deposit: { raw: "無須保證金", min: 0, max: 0, period: "once" } },
      contacts: { phone: "06-3369666", line: null, email: "666@iceuna.com", formUrl: "consultation.php" },
    });
  });

  test("UNIT-05 charmyfood 總公司地址、電話(886 開頭換成 07-)、email、LINE、公司名", () => {
    expect(parse(charmyfoodAdapter, charmyfoodHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "07-726-2306",
        line: "http://line.me/ti/p/@ihv7070y",
        email: "service@charmyfood.com.tw",
        formUrl: null,
      },
      hqAddress: "高雄市苓雅區中正一路315號10樓之2",
      companyName: "翔美食品興業股份有限公司",
    });
  });

  test("UNIT-05 dongcheng-men 豆花攤位式加盟金 3 萬;電話是手機、總店電話和地址不收", () => {
    const value = parse(dongchengMenAdapter, dongchengMenHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: { franchiseFee: { raw: "3萬", min: 30000, max: 30000, period: "once" } },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", () => {
    const errorPage = "<html><body><h1>404 找不到頁面</h1></body></html>";
    const adapters: Record<string, BrandAdapter> = {
      "wuhuama": wuhuamaAdapter,
      "tunjiang": tunjiangAdapter,
      "hochia203": hochia203Adapter,
      "onewonton": onewontonAdapter,
      "tianxinfang": tianxinfangAdapter,
      "shiyicage": shiyicageAdapter,
      "baoximantou": baoximantouAdapter,
      "longhoramen": longhoramenAdapter,
      "oninoodle68": oninoodle68Adapter,
      "taijaiochin": taijaiochinAdapter,
      "maodaxian": maodaxianAdapter,
      "hung-chu": hungChuAdapter,
      "blackball": blackballAdapter,
      "iceuna": iceunaAdapter,
      "charmyfood": charmyfoodAdapter,
      "dongcheng-men": dongchengMenAdapter,
    };
    for (const [id, adapter] of Object.entries(adapters)) {
      const result = adapter(errorPage, ADAPTER_CONTEXT);
      expect(result.status, id).toBe("error");
      if (result.status === "error") expect(result.error.code, id).toBe("PARSE_FAILED");
    }
  });
});
