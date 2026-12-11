import { describe, expect, test } from "vitest";
import { brand8funyayAdapter } from "../../crawler/adapters/8funyay";
import { brand3goodAdapter } from "../../crawler/adapters/3good";
import { chun8888Adapter } from "../../crawler/adapters/chun8888";
import { ciaowinAdapter } from "../../crawler/adapters/ciaowin";
import { giraffeAdapter } from "../../crawler/adapters/giraffe";
import { hts2012Adapter } from "../../crawler/adapters/hts2012";
import { lanxiantingAdapter } from "../../crawler/adapters/lanxianting";
import { magicbubbleLaundryAdapter } from "../../crawler/adapters/magicbubble-laundry";
import { myhotpotAdapter } from "../../crawler/adapters/myhotpot";
import { pigbusyAdapter } from "../../crawler/adapters/pigbusy";
import { shihshennewAdapter } from "../../crawler/adapters/shihshennew";
import { sugoiShabuShabuAdapter } from "../../crawler/adapters/sugoi-shabu-shabu";
import { tianshiaAdapter } from "../../crawler/adapters/tianshia";
import { xiaocunluweiAdapter } from "../../crawler/adapters/xiaocunluwei";
import { yangguoAdapter } from "../../crawler/adapters/yangguo";
import { yihuapalaceAdapter } from "../../crawler/adapters/yihuapalace";
import type { BrandAdapter } from "../../crawler/types";
import brand8funyayHtml from "../fixtures/crawler/8funyay.html?raw";
import brand3goodHtml from "../fixtures/crawler/3good.html?raw";
import chun8888Html from "../fixtures/crawler/chun8888.html?raw";
import ciaowinHtml from "../fixtures/crawler/ciaowin.html?raw";
import giraffeHtml from "../fixtures/crawler/giraffe.html?raw";
import hts2012Html from "../fixtures/crawler/hts2012.html?raw";
import lanxiantingHtml from "../fixtures/crawler/lanxianting.html?raw";
import magicbubbleLaundryHtml from "../fixtures/crawler/magicbubble-laundry.html?raw";
import myhotpotHtml from "../fixtures/crawler/myhotpot.html?raw";
import pigbusyHtml from "../fixtures/crawler/pigbusy.html?raw";
import shihshennewHtml from "../fixtures/crawler/shihshennew.html?raw";
import sugoiShabuShabuHtml from "../fixtures/crawler/sugoi-shabu-shabu.html?raw";
import tianshiaHtml from "../fixtures/crawler/tianshia.html?raw";
import xiaocunluweiHtml from "../fixtures/crawler/xiaocunluwei.html?raw";
import yangguoHtml from "../fixtures/crawler/yangguo.html?raw";
import yihuapalaceHtml from "../fixtures/crawler/yihuapalace.html?raw";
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

describe("UNIT-05 解析規則(第三批 B2 組 16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 magicbubble-laundry 免加盟金、免權利金、總投資 200 萬以內、10~20 坪、加盟專線、LINE、email、頁尾地址;其他兩支專線是手機不收", () => {
    const value = parse(magicbubbleLaundryAdapter, magicbubbleLaundryHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "免加盟金", min: 0, max: 0, period: "once" },
        royalty: { raw: "免權利金", min: 0, max: 0, period: "monthly" },
        totalInvestment: { raw: "200萬以內", min: null, max: 2000000, period: "once" },
      },
      areaPing: { min: 10, max: 20 },
      contacts: { phone: "07-788-1902", line: "https://line.me/ti/p/~aass503069", email: "sunping25@gmail.com", formUrl: null },
      hqAddress: "高雄市大寮區大寮路474巷20-2號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 3good 總部電話、創業輔導 LINE;email 被網站編碼隱藏,不收", () => {
    expect(parse(brand3goodAdapter, brand3goodHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "02-2995-0651", line: "https://line.me/R/ti/p/@826alglb", email: null, formUrl: null },
    });
  });

  test("UNIT-05 ciaowin 總部電話、LINE、創業諮詢連結", () => {
    expect(parse(ciaowinAdapter, ciaowinHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "02-2999-3118",
        line: "https://line.me/R/ti/p/@xgw7034u",
        email: null,
        formUrl: "https://www.ciaowin.com/about2/14#sign-form",
      },
    });
  });

  test("UNIT-05 tianshia 創業資金 39.9 萬、LINE、email;加盟專線是手機不收", () => {
    const value = parse(tianshiaAdapter, tianshiaHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: { totalInvestment: { raw: "39.9萬", min: 399000, max: 399000, period: "once" } },
      contacts: { phone: null, line: "https://line.me/ti/p/~abcdonw", email: "down2846@gmail.com", formUrl: null },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 hts2012 全套 28.8 萬;電話是手機、總店地址是門市,不收", () => {
    const value = parse(hts2012Adapter, hts2012Html);
    expect(value).toEqual({
      ...EMPTY,
      fees: { totalInvestment: { raw: "28.8萬", min: 288000, max: 288000, period: "once" } },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 xiaocunluwei 只有 email、LINE(取頁面內文那條)、頁尾地址;電話是手機不收", () => {
    const value = parse(xiaocunluweiAdapter, xiaocunluweiHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: {
        phone: null,
        line: "https://line.me/ti/p/~@917cggvv",
        email: "a36558635@gmail.com",
        formUrl: null,
      },
      hqAddress: "台東縣池上鄉中山路286號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 chun8888 0 加盟金、0 權利金、生財器具 39.8 萬、email、頁尾地址;電話是手機不收", () => {
    const value = parse(chun8888Adapter, chun8888Html);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "0加盟金", min: 0, max: 0, period: "once" },
        royalty: { raw: "0權利金", min: 0, max: 0, period: "monthly" },
        fitout: { raw: "39.8萬元", min: 398000, max: 398000, period: "once" },
      },
      contacts: { phone: null, line: null, email: "a1113582@yahoo.com.tw", formUrl: null },
      hqAddress: "新北市新莊區四維路155號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 shihshennew LINE、email、加盟諮詢表單、公司名、頁尾地址;總部專線是手機不收", () => {
    const value = parse(shihshennewAdapter, shihshennewHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: {
        phone: null,
        line: "https://line.me/R/ti/p/%40zpg3866p",
        email: "dayingguan@shihshennew.com.tw",
        formUrl: "https://docs.google.com/forms/d/1UIvDQL7hM0EAMXxKecAGEFPHA6DbuWt8J74AACwt-ps/viewform?pli=1&pli=1&edit_requested=true",
      },
      hqAddress: "彰化縣員林市員水路二段465巷31號",
      companyName: "大瀛冠有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 pigbusy 加盟金含設備 35 萬、保證金 5 萬、LINE、加盟申請(相對網址照原樣)、頁尾地址;專線是手機不收", () => {
    const value = parse(pigbusyAdapter, pigbusyHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "35萬元", min: 350000, max: 350000, period: "once" },
        deposit: { raw: "5萬元", min: 50000, max: 50000, period: "once" },
      },
      contacts: { phone: null, line: "https://line.me/ti/p/BRk6Lvbwh-", email: null, formUrl: "/join/" },
      hqAddress: "台中市西區忠明南路122號15樓之5",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 yangguo 電話、email、LINE、加盟表單、公司名", () => {
    expect(parse(yangguoAdapter, yangguoHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "04-22990351",
        line: "https://page.line.me/yangguo6028",
        email: "yangguo6028@gmail.com",
        formUrl: "https://www.yangguo.com.tw/franchise/form",
      },
      companyName: "美客餐飲有限公司",
    });
  });

  test("UNIT-05 sugoi-shabu-shabu 加盟金、保證金(中文大寫數字,只留原文)、40 坪以上、加盟專線;分店地址不收", () => {
    expect(parse(sugoiShabuShabuAdapter, sugoiShabuShabuHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "新台幣參拾萬元整", min: null, max: null, period: "once" },
        deposit: { raw: "新台幣伍拾萬元整", min: null, max: null, period: "once" },
      },
      areaPing: { min: 40, max: null },
      contacts: { phone: "02-86781191", line: null, email: null, formUrl: null },
    });
  });

  test("UNIT-05 myhotpot 公司名、公司地址;客服專線不是加盟專線、加盟專線是手機,電話不收", () => {
    const value = parse(myhotpotAdapter, myhotpotHtml);
    expect(value).toEqual({ ...EMPTY, hqAddress: "新北市中和區中正路963號10樓", companyName: "天地國際股份有限公司" });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 8funyay 加盟總部公司名(兩家取第一家)、電話、地址、email", () => {
    expect(parse(brand8funyayAdapter, brand8funyayHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "02-26305875", line: null, email: "a0954072626@gmail.com", formUrl: null },
      hqAddress: "台北市內湖區民權東路六段262號8樓",
      companyName: "八方悅餐飲事業有限公司",
    });
  });

  test("UNIT-05 lanxianting 加盟金、月權利金(取一般地區)、履約保證金、40 坪以上、電話、email", () => {
    expect(parse(lanxiantingAdapter, lanxiantingHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "50萬(未稅)", min: 500000, max: 500000, period: "once" },
        deposit: { raw: "50萬(約滿無息退還)", min: 500000, max: 500000, period: "once" },
        royalty: { raw: "15,000(未稅)/每月", min: 15000, max: 15000, period: "monthly" },
      },
      areaPing: { min: 40, max: null },
      contacts: { phone: "02-2225-5599", line: null, email: "LanXianTingThai@gmail.com", formUrl: null },
    });
  });

  test("UNIT-05 giraffe 50 坪以上、三場說明會(民國年換西元)、總管理處電話、LINE、公司地址", () => {
    expect(parse(giraffeAdapter, giraffeHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 50, max: null },
      briefings: [
        { date: "2026-12-24", place: "台北市中正區忠孝東路一段9號11F", url: null },
        { date: "2026-12-17", place: "桃園市桃園區三民路三段284號13F", url: null },
        { date: "2026-11-24", place: "台中市北屯區文心路四段81號14F之1", url: null },
      ],
      contacts: { phone: "02-5582-5168", line: "https://lin.ee/vwOsjzU", email: null, formUrl: null },
      hqAddress: "臺北市中正區忠孝東路一段9號",
    });
  });

  test("UNIT-05 yihuapalace 只有加盟洽詢 LINE;門市地址不收", () => {
    expect(parse(yihuapalaceAdapter, yihuapalaceHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, line: "https://line.me/R/ti/p/@599euqoz" },
    });
  });

  test.each([
    ["8funyay", brand8funyayAdapter],
    ["3good", brand3goodAdapter],
    ["chun8888", chun8888Adapter],
    ["ciaowin", ciaowinAdapter],
    ["giraffe", giraffeAdapter],
    ["hts2012", hts2012Adapter],
    ["lanxianting", lanxiantingAdapter],
    ["magicbubble-laundry", magicbubbleLaundryAdapter],
    ["myhotpot", myhotpotAdapter],
    ["pigbusy", pigbusyAdapter],
    ["shihshennew", shihshennewAdapter],
    ["sugoi-shabu-shabu", sugoiShabuShabuAdapter],
    ["tianshia", tianshiaAdapter],
    ["xiaocunluwei", xiaocunluweiAdapter],
    ["yangguo", yangguoAdapter],
    ["yihuapalace", yihuapalaceAdapter],
  ] satisfies [string, BrandAdapter][])("UNIT-05 %s 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", (id, adapter) => {
    const result = adapter("<html><body><h1>404 找不到頁面</h1></body></html>", ADAPTER_CONTEXT);
    expect(result.status, id).toBe("error");
    if (result.status === "error") expect(result.error.code, id).toBe("PARSE_FAILED");
  });
});
