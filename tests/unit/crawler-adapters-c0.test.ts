import { describe, expect, test } from "vitest";
import { brand8yoteaAdapter } from "../../crawler/adapters/8yotea";
import { applefriedchickenAdapter } from "../../crawler/adapters/applefriedchicken";
import { chatimeAdapter } from "../../crawler/adapters/chatime";
import { cheogajipAdapter } from "../../crawler/adapters/cheogajip";
import { daydaydrinks1Adapter } from "../../crawler/adapters/daydaydrinks1";
import { devilDfAdapter } from "../../crawler/adapters/devil-df";
import { dicosAdapter } from "../../crawler/adapters/dicos";
import { kebukeAdapter } from "../../crawler/adapters/kebuke";
import { presoteaAdapter } from "../../crawler/adapters/presotea";
import { sinlisiangAdapter } from "../../crawler/adapters/sinlisiang";
import { t4Adapter } from "../../crawler/adapters/t4";
import { teatopAdapter } from "../../crawler/adapters/teatop";
import { tengzhiAdapter } from "../../crawler/adapters/tengzhi";
import { tkkincAdapter } from "../../crawler/adapters/tkkinc";
import { tpTeaAdapter } from "../../crawler/adapters/tp-tea";
import { twopacAdapter } from "../../crawler/adapters/twopac";
import type { BrandAdapter } from "../../crawler/types";
import brand8yoteaHtml from "../fixtures/crawler/8yotea.html?raw";
import applefriedchickenHtml from "../fixtures/crawler/applefriedchicken.html?raw";
import chatimeHtml from "../fixtures/crawler/chatime.html?raw";
import cheogajipHtml from "../fixtures/crawler/cheogajip.html?raw";
import daydaydrinks1Html from "../fixtures/crawler/daydaydrinks1.html?raw";
import devilDfHtml from "../fixtures/crawler/devil-df.html?raw";
import dicosHtml from "../fixtures/crawler/dicos.html?raw";
import kebukeHtml from "../fixtures/crawler/kebuke.html?raw";
import presoteaHtml from "../fixtures/crawler/presotea.html?raw";
import sinlisiangHtml from "../fixtures/crawler/sinlisiang.html?raw";
import t4Html from "../fixtures/crawler/t4.html?raw";
import teatopHtml from "../fixtures/crawler/teatop.html?raw";
import tengzhiHtml from "../fixtures/crawler/tengzhi.html?raw";
import tkkincHtml from "../fixtures/crawler/tkkinc.html?raw";
import tpTeaHtml from "../fixtures/crawler/tp-tea.html?raw";
import twopacHtml from "../fixtures/crawler/twopac.html?raw";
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

describe("UNIT-05 解析規則(c0 批 16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 kebuke 頁尾的 0800 電話、email、LINE;表單在頁面內沒有網址", () => {
    expect(parse(kebukeAdapter, kebukeHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "0800-000-961", line: "https://lin.ee/oRPIIcr", email: "info@kebuke.com", formUrl: null },
    });
  });

  test("UNIT-05 chatime 加盟內容都是圖片,只有標題,回全空", () => {
    expect(parse(chatimeAdapter, chatimeHtml)).toEqual(EMPTY);
  });

  test("UNIT-05 teatop 加盟專線、頁尾地址、加盟表單", () => {
    expect(parse(teatopAdapter, teatopHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "0800-265568", line: null, email: null, formUrl: "https://www.teatop.com.tw/join/" },
      hqAddress: "台中市北屯區南興路929號",
    });
  });

  test("UNIT-05 8yotea 最少 15 坪、LINE、公司名(取自網頁標題);費用是圖片不收", () => {
    expect(parse(brand8yoteaAdapter, brand8yoteaHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 15, max: null },
      contacts: { ...NO_CONTACTS, line: "https://line.me/R/ti/p/@274xgrzj?oat__id=3390941" },
      companyName: "八曜國際有限公司",
    });
  });

  test("UNIT-05 presotea 加盟專線、地址;email 被網站加密,不收", () => {
    expect(parse(presoteaAdapter, presoteaHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "0800-222-658" },
      hqAddress: "新北市土城區復興街3號",
    });
  });

  test("UNIT-05 tp-tea 加盟專線(不是總機)、10～15 坪、地址、LINE、加盟申請書", () => {
    expect(parse(tpTeaAdapter, tpTeaHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 10, max: 15 },
      contacts: {
        phone: "0800-800533",
        line: "https://line.naver.jp/ti/p/fNRq8TYIaL",
        email: null,
        formUrl: "https://tw.tp-tea.com/join/form.php",
      },
      hqAddress: "台中市南屯區龍富路三段565號2樓之1",
    });
  });

  test("UNIT-05 t4 加盟專線是手機不收;email、地址、諮詢表單", () => {
    const value = parse(t4Adapter, t4Html);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, email: "t4@t4.com.tw", formUrl: "https://www.t4.com.tw/contact2.php" },
      hqAddress: "台中市豐原區保康路131巷7號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 daydaydrinks1 頁面只有流程說明,沒有費用和聯絡方式,回全空", () => {
    expect(parse(daydaydrinks1Adapter, daydaydrinks1Html)).toEqual(EMPTY);
  });

  test("UNIT-05 twopac 只收台灣的 LINE;澳洲 email 和大陸手機不收", () => {
    const value = parse(twopacAdapter, twopacHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { ...NO_CONTACTS, line: "https://line.me/ti/p/~pac923" } });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 devil-df 取店面式加盟金和保證金、電話、線上預約連結(相對網址照原樣)", () => {
    expect(parse(devilDfAdapter, devilDfHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "100,000 新台幣／次", min: 100000, max: 100000, period: "once" },
        deposit: { raw: "新台幣15萬", min: 150000, max: 150000, period: "once" },
      },
      contacts: { ...NO_CONTACTS, phone: "04-892-0199", formUrl: "join2.php" },
    });
  });

  test("UNIT-05 tengzhi 免保證金、免權利金、最大方案總投資、LINE、總部地址、公司名;email 加密、電話是手機不收", () => {
    const value = parse(tengzhiAdapter, tengzhiHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        deposit: { raw: "免保證金", min: 0, max: 0, period: "once" },
        royalty: { raw: "免權利金", min: 0, max: 0, period: "monthly" },
        totalInvestment: { raw: "NT$ 1,150,000起", min: 1150000, max: null, period: "once" },
      },
      contacts: { ...NO_CONTACTS, line: "https://line.me/ti/p/YGEXd8mbEk" },
      hqAddress: "高雄市楠梓區後昌新路49號",
      companyName: "騰之有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 sinlisiang 客服電話(括號區碼)、email、LINE、總部地址、公司名", () => {
    expect(parse(sinlisiangAdapter, sinlisiangHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "06-2039131",
        line: "https://line.me/R/ti/p/@693mhxys?from=page&accountId=693mhxys",
        email: "b9046373@gmail.com",
        formUrl: null,
      },
      hqAddress: "台南市新市區中正路22號",
      companyName: "鑫立祥食品有限公司",
    });
  });

  test("UNIT-05 cheogajip LINE、我要加盟表單、公司名(取自網頁標題)", () => {
    expect(parse(cheogajipAdapter, cheogajipHtml)).toEqual({
      ...EMPTY,
      contacts: {
        ...NO_CONTACTS,
        line: "https://line.me/R/ti/p/%40mcs9708u",
        formUrl: "https://www.cheogajip.com.tw/franchisee/form/",
      },
      companyName: "好味食飲股份有限公司",
    });
  });

  test("UNIT-05 applefriedchicken 免保證金、免權利金、LINE;頁尾地址是總店,不收", () => {
    expect(parse(applefriedchickenAdapter, applefriedchickenHtml)).toEqual({
      ...EMPTY,
      fees: {
        deposit: { raw: "免保證金", min: 0, max: 0, period: "once" },
        royalty: { raw: "免權利金", min: 0, max: 0, period: "monthly" },
      },
      contacts: { ...NO_CONTACTS, line: "https://line.me/R/ti/p/@appleg" },
    });
  });

  test("UNIT-05 dicos 加盟內容是圖片,只收頁尾的公司名", () => {
    expect(parse(dicosAdapter, dicosHtml)).toEqual({ ...EMPTY, companyName: "台灣頂巧餐飲事業股份有限公司" });
  });

  test("UNIT-05 tkkinc 只收品牌加盟專線寫的 email;客服信箱、客服和外帶電話不收", () => {
    expect(parse(tkkincAdapter, tkkincHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, email: "store888@tkkinc.com.tw" },
    });
  });

  const adapters: [string, BrandAdapter][] = [
    ["kebuke", kebukeAdapter],
    ["chatime", chatimeAdapter],
    ["teatop", teatopAdapter],
    ["8yotea", brand8yoteaAdapter],
    ["presotea", presoteaAdapter],
    ["tp-tea", tpTeaAdapter],
    ["t4", t4Adapter],
    ["daydaydrinks1", daydaydrinks1Adapter],
    ["twopac", twopacAdapter],
    ["devil-df", devilDfAdapter],
    ["tengzhi", tengzhiAdapter],
    ["sinlisiang", sinlisiangAdapter],
    ["cheogajip", cheogajipAdapter],
    ["applefriedchicken", applefriedchickenAdapter],
    ["dicos", dicosAdapter],
    ["tkkinc", tkkincAdapter],
  ];

  test.each(adapters)("UNIT-05 %s 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", (_id, adapter) => {
    const result = adapter("<html><body><h1>404 找不到頁面</h1></body></html>", ADAPTER_CONTEXT);
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error.code).toBe("PARSE_FAILED");
  });
});
