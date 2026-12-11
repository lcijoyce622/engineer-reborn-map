import { describe, expect, test } from "vitest";
import { apple203Adapter } from "../../crawler/adapters/apple203";
import { baristaAdapter } from "../../crawler/adapters/barista";
import { cityburgerAdapter } from "../../crawler/adapters/cityburger";
import { ejeAdapter } from "../../crawler/adapters/eje";
import { funWayAdapter } from "../../crawler/adapters/fun-way";
import { hambdasAdapter } from "../../crawler/adapters/hambdas";
import { komedaAdapter } from "../../crawler/adapters/komeda";
import { laooCoffeeAdapter } from "../../crawler/adapters/laoo-coffee";
import { mehercafeAdapter } from "../../crawler/adapters/mehercafe";
import { morningchickenAdapter } from "../../crawler/adapters/morningchicken";
import { obanAdapter } from "../../crawler/adapters/oban";
import { simplemartretailAdapter } from "../../crawler/adapters/simplemartretail";
import { suoyicoffeeAdapter } from "../../crawler/adapters/suoyicoffee";
import { yglohasAdapter } from "../../crawler/adapters/yglohas";
import { yuangiAdapter } from "../../crawler/adapters/yuangi";
import type { BrandAdapter } from "../../crawler/types";
import apple203Html from "../fixtures/crawler/apple203.html?raw";
import baristaHtml from "../fixtures/crawler/barista.html?raw";
import cityburgerHtml from "../fixtures/crawler/cityburger.html?raw";
import ejeHtml from "../fixtures/crawler/eje.html?raw";
import funWayHtml from "../fixtures/crawler/fun-way.html?raw";
import hambdasHtml from "../fixtures/crawler/hambdas.html?raw";
import komedaHtml from "../fixtures/crawler/komeda.html?raw";
import laooCoffeeHtml from "../fixtures/crawler/laoo-coffee.html?raw";
import mehercafeHtml from "../fixtures/crawler/mehercafe.html?raw";
import morningchickenHtml from "../fixtures/crawler/morningchicken.html?raw";
import obanHtml from "../fixtures/crawler/oban.html?raw";
import simplemartretailHtml from "../fixtures/crawler/simplemartretail.html?raw";
import suoyicoffeeHtml from "../fixtures/crawler/suoyicoffee.html?raw";
import yglohasHtml from "../fixtures/crawler/yglohas.html?raw";
import yuangiHtml from "../fixtures/crawler/yuangi.html?raw";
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

const free = (raw: string, period: "once" | "monthly") => ({ raw, min: 0, max: 0, period });

describe("UNIT-05 解析規則(第三批 c1,16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 hambdas 加盟金、保證金 0 元、免權利金、39.9 萬元專案、email、公司名和地址;加盟專線是手機不收", () => {
    const value = parse(hambdasAdapter, hambdasHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: free("新台幣 0 元", "once"),
        deposit: free("新台幣 0 元", "once"),
        royalty: free("免權利金", "monthly"),
        totalInvestment: { raw: "39.9 萬元", min: 399000, max: 399000, period: "once" },
      },
      contacts: { ...NO_CONTACTS, email: "hambdas@gmail.com" },
      hqAddress: "台中市北屯區軍功里軍和街94號",
      companyName: "金斗雲企業有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 simplemartretail 公司電話、加盟諮詢表單、公司名;客服信箱和客服 0800 不收", () => {
    expect(parse(simplemartretailAdapter, simplemartretailHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "02-2792-0501",
        line: null,
        email: null,
        formUrl: "https://www.simplemartretail.com/%e9%80%a3%e9%8e%96%e5%8a%a0%e7%9b%9f/%e5%8a%a0%e7%9b%9f%e7%94%b3%e8%ab%8b/",
      },
      companyName: "三商家購股份有限公司",
    });
  });

  test("UNIT-05 oban 頁尾聯絡區的電話、email、地址", () => {
    expect(parse(obanAdapter, obanHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "04-2321-9777", email: "a23219777@gmail.com" },
      hqAddress: "台中市西屯區河南路四段71號",
    });
  });

  test("UNIT-05 fun-way 自備資金、設備費、不另收保證金(中文數字只留原文);聯絡人電話是手機不收", () => {
    const value = parse(funWayAdapter, funWayHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        deposit: free("不另收保證金", "once"),
        fitout: { raw: "十三萬元", min: null, max: null, period: "once" },
        totalInvestment: { raw: "十六萬八千圓", min: null, max: null, period: "once" },
      },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 cityburger 主品牌方案 109 萬(總投資)、加盟專線、加盟諮詢表單(相對網址照原樣)、頁尾地址(空格去掉)、公司名;信箱被擋掉不收;貨櫃店方案的免權利金不收", () => {
    expect(parse(cityburgerAdapter, cityburgerHtml)).toEqual({
      ...EMPTY,
      fees: { totalInvestment: { raw: "109萬 翻轉人生", min: 1090000, max: 1090000, period: "once" } },
      contacts: { ...NO_CONTACTS, phone: "0800-872-642", formUrl: "join_form.html" },
      hqAddress: "桃園市蘆竹區油管路一段696號",
      companyName: "屹澧股份有限公司",
    });
  });

  test("UNIT-05 morningchicken 開店準備資金 100 萬以上、15 坪以上、加盟專線、email;表單在頁面內沒有網址", () => {
    expect(parse(morningchickenAdapter, morningchickenHtml)).toEqual({
      ...EMPTY,
      fees: { totalInvestment: { raw: "新台幣 100 萬元以上", min: 1000000, max: null, period: "once" } },
      areaPing: { min: 15, max: null },
      contacts: { ...NO_CONTACTS, phone: "0800-200-501", email: "mcck7k7@gmail.com" },
    });
  });

  test("UNIT-05 yuangi 加盟金額取第一區、保證金 50 萬(本票)、20 坪以上、加盟服務專線、我要加盟頁;頁尾地址是總店,不收", () => {
    expect(parse(yuangiAdapter, yuangiHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "新台幣:128萬元整", min: 1280000, max: 1280000, period: "once" },
        deposit: { raw: "50萬元(本票)", min: 500000, max: 500000, period: "once" },
      },
      areaPing: { min: 20, max: null },
      contacts: { ...NO_CONTACTS, phone: "0800-888252", formUrl: "franchise.php" },
    });
  });

  test("UNIT-05 apple203 加盟電話、公司名;頁尾地址沒有「區」,地址工具抓不到,不收;預約電話是手機不收", () => {
    const value = parse(apple203Adapter, apple203Html);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "02-2333-1203" },
      companyName: "輝久股份有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 laoo-coffee 聯絡我們的地址、電話、email 和加入老窩的表單網址", () => {
    expect(parse(laooCoffeeAdapter, laooCoffeeHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "03-3221161", line: null, email: "laoo.coffee@gmail.com", formUrl: "https://forms.gle/jwaX5ZtPA64FQvCCA" },
      hqAddress: "桃園市龜山區南上路384號",
    });
  });

  test("UNIT-05 komeda 只有加盟諮詢表單網址", () => {
    expect(parse(komedaAdapter, komedaHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, formUrl: "https://komeda.com.tw/join_us/joiningshops" },
    });
  });

  test("UNIT-05 barista 加盟權利金(=加盟金)和保證金各 30~100 萬、洽詢專線", () => {
    expect(parse(baristaAdapter, baristaHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "新台幣30~100萬", min: 300000, max: 1000000, period: "once" },
        deposit: { raw: "新台幣30~100萬", min: 300000, max: 1000000, period: "once" },
      },
      contacts: { ...NO_CONTACTS, phone: "02-8751-2008" },
    });
  });

  test("UNIT-05 suoyicoffee 免月費 0 權利金、LINE、email;加盟專線是手機不收", () => {
    const value = parse(suoyicoffeeAdapter, suoyicoffeeHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: { royalty: free("免月費・0 權利金", "monthly") },
      contacts: { ...NO_CONTACTS, line: "https://line.me/ti/p/pF2azzjit6", email: "suoyicoffee@gmail.com" },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 mehercafe 頁尾電話、地址(空格去掉)、LINE;email 被擋掉不收,加盟表單沒有網址", () => {
    expect(parse(mehercafeAdapter, mehercafeHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "04-2213-6936", line: "https://line.me/ti/p/~@meher" },
      hqAddress: "台中市東區三賢街113號",
    });
  });

  test("UNIT-05 yglohas 15~20 坪、聯絡資訊的電話、LINE、地址、公司名;聯絡人電話是手機不收", () => {
    const value = parse(yglohasAdapter, yglohasHtml);
    expect(value).toEqual({
      ...EMPTY,
      areaPing: { min: 15, max: 20 },
      contacts: { ...NO_CONTACTS, phone: "02-2660-2520", line: "https://line.me/R/ti/p/%40892nixeu" },
      hqAddress: "新北市汐止區東勢街58號1樓",
      companyName: "揚格樂活有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 eje 加盟總部的電話、email(頁尾那個)、地址(空格去掉)、公司名", () => {
    expect(parse(ejeAdapter, ejeHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "02-2278-9663", email: "ejelaundry@gmail.com" },
      hqAddress: "新北市三重區興德路88號9樓",
      companyName: "衣潔有限公司",
    });
  });

  test.each<[string, BrandAdapter]>([
    ["apple203", apple203Adapter],
    ["barista", baristaAdapter],
    ["cityburger", cityburgerAdapter],
    ["eje", ejeAdapter],
    ["fun-way", funWayAdapter],
    ["hambdas", hambdasAdapter],
    ["komeda", komedaAdapter],
    ["laoo-coffee", laooCoffeeAdapter],
    ["mehercafe", mehercafeAdapter],
    ["morningchicken", morningchickenAdapter],
    ["oban", obanAdapter],
    ["simplemartretail", simplemartretailAdapter],
    ["suoyicoffee", suoyicoffeeAdapter],
    ["yglohas", yglohasAdapter],
    ["yuangi", yuangiAdapter],
  ])("UNIT-05 %s 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", (_id, adapter) => {
    const result = adapter("<html><body><h1>404 找不到頁面</h1></body></html>", ADAPTER_CONTEXT);
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error.code).toBe("PARSE_FAILED");
  });
});
