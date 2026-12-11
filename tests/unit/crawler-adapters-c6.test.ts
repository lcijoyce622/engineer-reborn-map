import { describe, expect, test } from "vitest";
import { austinenglishAdapter } from "../../crawler/adapters/austinenglish";
import { baDouYaoAdapter } from "../../crawler/adapters/ba-dou-yao";
import { baoshenAdapter } from "../../crawler/adapters/baoshen";
import { chuanciAdapter } from "../../crawler/adapters/chuanci";
import { chuanzueisiangAdapter } from "../../crawler/adapters/chuanzueisiang";
import { coffeexcoffeeAdapter } from "../../crawler/adapters/coffeexcoffee";
import { donutesAdapter } from "../../crawler/adapters/donutes";
import { fullFoodAdapter } from "../../crawler/adapters/full-food";
import { hanjuAdapter } from "../../crawler/adapters/hanju";
import { jhujianAdapter } from "../../crawler/adapters/jhujian";
import { laputouAdapter } from "../../crawler/adapters/laputou";
import { libaispicyAdapter } from "../../crawler/adapters/libaispicy";
import { mkCoffeeAdapter } from "../../crawler/adapters/mk-coffee";
import { speedyLaundryAdapter } from "../../crawler/adapters/speedy-laundry";
import { spicyqueenAdapter } from "../../crawler/adapters/spicyqueen";
import { uWashAdapter } from "../../crawler/adapters/u-wash";
import type { BrandAdapter } from "../../crawler/types";
import austinenglishHtml from "../fixtures/crawler/austinenglish.html?raw";
import baDouYaoHtml from "../fixtures/crawler/ba-dou-yao.html?raw";
import baoshenHtml from "../fixtures/crawler/baoshen.html?raw";
import chuanciHtml from "../fixtures/crawler/chuanci.html?raw";
import chuanzueisiangHtml from "../fixtures/crawler/chuanzueisiang.html?raw";
import coffeexcoffeeHtml from "../fixtures/crawler/coffeexcoffee.html?raw";
import donutesHtml from "../fixtures/crawler/donutes.html?raw";
import fullFoodHtml from "../fixtures/crawler/full-food.html?raw";
import hanjuHtml from "../fixtures/crawler/hanju.html?raw";
import jhujianHtml from "../fixtures/crawler/jhujian.html?raw";
import laputouHtml from "../fixtures/crawler/laputou.html?raw";
import libaispicyHtml from "../fixtures/crawler/libaispicy.html?raw";
import mkCoffeeHtml from "../fixtures/crawler/mk-coffee.html?raw";
import speedyLaundryHtml from "../fixtures/crawler/speedy-laundry.html?raw";
import spicyqueenHtml from "../fixtures/crawler/spicyqueen.html?raw";
import uWashHtml from "../fixtures/crawler/u-wash.html?raw";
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

describe("UNIT-05 解析規則(第 c6 批 16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 coffeexcoffee LINE、email、總部地址;手機不收,方案價格不歸類成費用", () => {
    const value = parse(coffeexcoffeeAdapter, coffeexcoffeeHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { phone: null, line: "https://line.me/ti/p/GKos4BRFs5", email: "kcoffeexcoffee@gmail.com", formUrl: null },
      hqAddress: "台南市善化區光復路518號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 mk-coffee 加盟表單連結、頁尾電話和公司名;地址沒寫「市」不收", () => {
    const value = parse(mkCoffeeAdapter, mkCoffeeHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { phone: "02-26437188", line: null, email: null, formUrl: "https://docs.google.com/forms/d/1sjqICRK-m6mfu3F6SwulZVmEWfldK8O7e39btm61SEI/edit?hl=zh-tw" },
      companyName: "馬克老爹有限公司",
    });
  });

  test("UNIT-05 donutes 頁尾電話(寫成「07 - 3120799」)和 LINE;表單在頁面內沒有網址", () => {
    const value = parse(donutesAdapter, donutesHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { phone: "07-3120799", line: "https://page.line.me/418zlgly", email: null, formUrl: null },
    });
  });

  test("UNIT-05 libaispicy 頁尾公司名和地址;客服專線不當加盟電話、加盟專線是手機", () => {
    const value = parse(libaispicyAdapter, libaispicyHtml);
    expect(value).toEqual({
      ...EMPTY,
      hqAddress: "新北市中和區中正路963號10樓",
      companyName: "天地國際股份有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 chuanzueisiang 店面式加盟金、頁尾市話、email、LINE、地址;手機不收", () => {
    const value = parse(chuanzueisiangAdapter, chuanzueisiangHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: { franchiseFee: { raw: "店面式加盟金$388,000", min: 388000, max: 388000, period: "once" } },
      contacts: { phone: "02-2251-5522", line: "https://line.me/ti/p/~@442qncuv", email: "mark88168@gmail.com", formUrl: null },
      hqAddress: "新北市新莊區瓊林南路125號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 laputou 頁尾 email、地址和公司名;電話是手機、LINE 圖示連到 Instagram 都不收", () => {
    const value = parse(laputouAdapter, laputouHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, email: "laputou2020@gmail.com" },
      hqAddress: "彰化縣鹿港鎮東石里省中街43巷3號",
      companyName: "味正佳餐飲股份有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 full-food email 和加盟洽詢連結;加盟專線是手機、示範門市地址不收", () => {
    const value = parse(fullFoodAdapter, fullFoodHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, email: "chiuhsiang.foods@yahoo.com.tw", formUrl: "joincontact.php" },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 ba-dou-yao 坪數 30 坪以上、LINE、email、頁尾地址;「先不收加盟金」不算費用,電話是手機不收", () => {
    const value = parse(baDouYaoAdapter, baDouYaoHtml);
    expect(value).toEqual({
      ...EMPTY,
      areaPing: { min: 30, max: null },
      contacts: { phone: null, line: "https://line.me/ti/p/~0900000000", email: "hsiang.c610@gmail.com", formUrl: null },
      hqAddress: "嘉義縣民雄鄉公園路266號",
    });
    // LINE 連結本身用手機號碼當帳號,其餘欄位不能出現
    expect(JSON.stringify({ ...value, contacts: { ...value.contacts, line: null } })).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 jhujian 自有店面建議坪數 40–50 坪;沒寫金額和聯絡方式", () => {
    const value = parse(jhujianAdapter, jhujianHtml);
    expect(value).toEqual({
      ...EMPTY,
      areaPing: { min: 40, max: 50 },
    });
  });

  test("UNIT-05 spicyqueen 頁尾電話、email、地址、LINE 和「我要加盟」表單", () => {
    const value = parse(spicyqueenAdapter, spicyqueenHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { phone: "062437229", line: "https://lin.ee/WYPgaz3", email: "spicyqueen.pm@ecgroup.tw", formUrl: "https://forms.gle/xdXyRCJEjoW6Ec9V7" },
      hqAddress: "台南市永康區中正路542巷2號",
    });
  });

  test("UNIT-05 baoshen 只有手機的加盟專線,結果全空", () => {
    const value = parse(baoshenAdapter, baoshenHtml);
    expect(value).toEqual(EMPTY);
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 hanju 頁尾 email 和地址;客服專線不當加盟電話", () => {
    const value = parse(hanjuAdapter, hanjuHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, email: "hanju202051@gmail.com" },
      hqAddress: "桃園市桃園區宏昌六街142之1號",
    });
  });

  test("UNIT-05 u-wash 免加盟金、email;LINE 只是文字不是連結,不收", () => {
    const value = parse(uWashAdapter, uWashHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: { franchiseFee: { raw: "免加盟金", min: 0, max: 0, period: "once" } },
      contacts: { ...NO_CONTACTS, email: "youwash2014@gmail.com" },
    });
  });

  test("UNIT-05 speedy-laundry 店面坪數約 20 坪以上", () => {
    const value = parse(speedyLaundryAdapter, speedyLaundryHtml);
    expect(value).toEqual({
      ...EMPTY,
      areaPing: { min: 20, max: null },
    });
  });

  test("UNIT-05 chuanci 總公司市話、email、公司名和 LINE;手機不收,地址沒有區不收", () => {
    const value = parse(chuanciAdapter, chuanciHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { phone: "04-7637101", line: "https://line.me/ti/p/eGFhhy4Y52", email: "ai@life.url.tw", formUrl: null },
      companyName: "傳啟有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 austinenglish 總部專線、地址和 LINE", () => {
    const value = parse(austinenglishAdapter, austinenglishHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { phone: "03-357-0230", line: "https://lin.ee/FXz24Fa", email: null, formUrl: null },
      hqAddress: "桃園市桃園區大業路二段167號",
    });
  });

  const errorPage = "<html><body><h1>404 找不到頁面</h1></body></html>";
  const adapters: [string, BrandAdapter][] = [
    ["austinenglish", austinenglishAdapter],
    ["ba-dou-yao", baDouYaoAdapter],
    ["baoshen", baoshenAdapter],
    ["chuanci", chuanciAdapter],
    ["chuanzueisiang", chuanzueisiangAdapter],
    ["coffeexcoffee", coffeexcoffeeAdapter],
    ["donutes", donutesAdapter],
    ["full-food", fullFoodAdapter],
    ["hanju", hanjuAdapter],
    ["jhujian", jhujianAdapter],
    ["laputou", laputouAdapter],
    ["libaispicy", libaispicyAdapter],
    ["mk-coffee", mkCoffeeAdapter],
    ["speedy-laundry", speedyLaundryAdapter],
    ["spicyqueen", spicyqueenAdapter],
    ["u-wash", uWashAdapter],
  ];
  test.each(adapters)("UNIT-05 %s 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", (_id, adapter) => {
    const result = adapter(errorPage, ADAPTER_CONTEXT);
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error.code).toBe("PARSE_FAILED");
  });
});
