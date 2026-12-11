import { describe, expect, test } from "vitest";
import { allianceLaundryAdapter } from "../../crawler/adapters/alliance-laundry";
import { dannykidsAdapter } from "../../crawler/adapters/dannykids";
import { darutonAdapter } from "../../crawler/adapters/daruton";
import { eagletwAdapter } from "../../crawler/adapters/eagletw";
import { ezLaundryAdapter } from "../../crawler/adapters/ez-laundry";
import { hellomosaandnasaAdapter } from "../../crawler/adapters/hellomosaandnasa";
import { jaouyangAdapter } from "../../crawler/adapters/jaouyang";
import { mpmmathAdapter } from "../../crawler/adapters/mpmmath";
import { peterlaiAdapter } from "../../crawler/adapters/peterlai";
import { royaleliteAdapter } from "../../crawler/adapters/royalelite";
import { rubyAdapter } from "../../crawler/adapters/ruby";
import { sesamevillageAdapter } from "../../crawler/adapters/sesamevillage";
import { tactAdapter } from "../../crawler/adapters/tact";
import { yfctMalatangAdapter } from "../../crawler/adapters/yfct-malatang";
import { yihotpotAdapter } from "../../crawler/adapters/yihotpot";
import { yilexilaundryAdapter } from "../../crawler/adapters/yilexilaundry";
import type { BrandAdapter } from "../../crawler/types";
import allianceLaundryHtml from "../fixtures/crawler/alliance-laundry.html?raw";
import dannykidsHtml from "../fixtures/crawler/dannykids.html?raw";
import darutonHtml from "../fixtures/crawler/daruton.html?raw";
import eagletwHtml from "../fixtures/crawler/eagletw.html?raw";
import ezLaundryHtml from "../fixtures/crawler/ez-laundry.html?raw";
import hellomosaandnasaHtml from "../fixtures/crawler/hellomosaandnasa.html?raw";
import jaouyangHtml from "../fixtures/crawler/jaouyang.html?raw";
import mpmmathHtml from "../fixtures/crawler/mpmmath.html?raw";
import peterlaiHtml from "../fixtures/crawler/peterlai.html?raw";
import royaleliteHtml from "../fixtures/crawler/royalelite.html?raw";
import rubyHtml from "../fixtures/crawler/ruby.html?raw";
import sesamevillageHtml from "../fixtures/crawler/sesamevillage.html?raw";
import tactHtml from "../fixtures/crawler/tact.html?raw";
import yfctMalatangHtml from "../fixtures/crawler/yfct-malatang.html?raw";
import yihotpotHtml from "../fixtures/crawler/yihotpot.html?raw";
import yilexilaundryHtml from "../fixtures/crawler/yilexilaundry.html?raw";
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

describe("UNIT-05 解析規則(第 c7 批 16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 mpmmath 頁尾的聯絡電話和地址(地址被標籤拆成兩段);表單在頁面內沒有網址", () => {
    expect(parse(mpmmathAdapter, mpmmathHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "02-6616-6617" },
      hqAddress: "台北市南港區重陽路198號9樓",
    });
  });

  test("UNIT-05 sesamevillage 頁尾一行的地址、服務專線、信箱、公司名;加盟諮詢頁", () => {
    expect(parse(sesamevillageAdapter, sesamevillageHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "02-2545-3588",
        line: null,
        email: "service@sesamevillage.tw",
        formUrl: "https://www.sesamevillage.tw/join/202306140001.html",
      },
      hqAddress: "台北市中山區長春路328號8樓",
      companyName: "芝蔴村文教股份有限公司",
    });
  });

  test("UNIT-05 tact 試算表的加盟費用和保證金、頁尾電話地址、LINE、公司名;隨坪數變動的建議準備資金不收", () => {
    expect(parse(tactAdapter, tactHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "600,000", min: 600000, max: 600000, period: "once" },
        deposit: { raw: "250,000", min: 250000, max: 250000, period: "once" },
      },
      contacts: { phone: "02-2577-1522", line: "https://page.line.me/746ttwur?openQrModal=true", email: null, formUrl: null },
      hqAddress: "台北市松山區南京東路四段126號9樓",
      companyName: "台灣拓人教育事業股份有限公司",
    });
  });

  test("UNIT-05 eagletw 建議坪數、頁尾電話和地址、LINE、我要加盟表單(相對網址照原樣)", () => {
    expect(parse(eagletwAdapter, eagletwHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 60, max: 100 },
      contacts: { phone: "03-563-5733", line: "https://lin.ee/FtzNxi2", email: null, formUrl: "tw/franchising/contact" },
      hqAddress: "新竹市金山六街7號",
    });
  });

  test("UNIT-05 jaouyang 頁尾的服務專線(海外留學專線不收)、地址、公司名", () => {
    expect(parse(jaouyangAdapter, jaouyangHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "03-355-6099" },
      hqAddress: "桃園市桃園區同德二街1號",
      companyName: "朝陽富元教育股份有限公司",
    });
  });

  test("UNIT-05 royalelite 公司資訊的電話和地址、加盟申請頁;信箱被網站編碼隱藏,不收", () => {
    expect(parse(royaleliteAdapter, royaleliteHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "03-326-8270", formUrl: "https://royalelite.com.tw/website/join/application" },
      hqAddress: "桃園市桃園區同德二街1號6樓",
    });
  });

  test("UNIT-05 hellomosaandnasa 加盟專線取第一支、LINE、總部地址(去掉郵遞區號)和公司名", () => {
    expect(parse(hellomosaandnasaAdapter, hellomosaandnasaHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "07-3227568",
        line: "https://liff.line.me/1645278921-kWRPP32q/?accountId=828gsiqf",
        email: null,
        formUrl: null,
      },
      hqAddress: "高雄市三民區北平二街16號6樓",
      companyName: "美樂蒂文教科技興業股份有限公司",
    });
  });

  test("UNIT-05 dannykids 加盟說明頁只有優勢介紹,各欄位全空", () => {
    expect(parse(dannykidsAdapter, dannykidsHtml)).toEqual(EMPTY);
  });

  test("UNIT-05 yfct-malatang 信箱、頁尾地址、LINE、加盟申請頁;電話是手機不收", () => {
    const value = parse(yfctMalatangAdapter, yfctMalatangHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: {
        phone: null,
        line: "https://line.me/ti/p/MqFr5xNi1K",
        email: "jl0531116@gmail.com",
        formUrl: "https://yfct-malatang.com/paper/other_page.php?id=15498",
      },
      hqAddress: "高雄市三民區建興路382號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 daruton 免加盟金算 0 元、餐車生財器具、電話、地址、LINE、公司名;信箱被網站編碼隱藏,不收", () => {
    expect(parse(darutonAdapter, darutonHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "免加盟金", min: 0, max: 0, period: "once" },
        fitout: { raw: "268,000元", min: 268000, max: 268000, period: "once" },
      },
      contacts: { ...NO_CONTACTS, phone: "04-25132888", line: "https://lin.ee/52rCd5i" },
      hqAddress: "台中市豐原區水源路427巷8號",
      companyName: "大滷桶國際有限公司",
    });
  });

  test("UNIT-05 yihotpot 只有 LINE;加盟專線是手機不收", () => {
    const value = parse(yihotpotAdapter, yihotpotHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { ...NO_CONTACTS, line: "https://line.me/ti/p/T7wb47r3Fw" } });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 yilexilaundry 取第一組(高雄)的電話和地址,各區專線不收;信箱、公司名", () => {
    expect(parse(yilexilaundryAdapter, yilexilaundryHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "07-8123003", email: "yilexi168@gmail.com" },
      hqAddress: "高雄市前鎮區新衙路144號2樓",
      companyName: "衣樂洗國際有限公司",
    });
  });

  test("UNIT-05 ez-laundry 第一支市話、信箱、LINE;第二支手機和兩個門市地址不收", () => {
    const value = parse(ezLaundryAdapter, ezLaundryHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { phone: "07-5313349", line: "https://lin.ee/0YTt6Gc", email: "jasona9734@hotmail.com", formUrl: null },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 alliance-laundry 不需要加盟金算 0 元、服務專線、信箱、LINE、公司名;加盟專線是手機不收", () => {
    const value = parse(allianceLaundryAdapter, allianceLaundryHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: { franchiseFee: { raw: "不需要加盟金", min: 0, max: 0, period: "once" } },
      contacts: { phone: "02-2987-7171", line: "https://lin.ee/zNmQwut", email: "service@alliance-laundry.com.tw", formUrl: null },
      companyName: "宏宇洗衣設備有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 ruby 免費諮詢專線、台北總公司地址、坪數範圍;台中高雄分公司不收", () => {
    expect(parse(rubyAdapter, rubyHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 60, max: 70 },
      contacts: { ...NO_CONTACTS, phone: "0800-631-331" },
      hqAddress: "台北市大安區安和路二段70號",
    });
  });

  test("UNIT-05 peterlai 客服電話、信箱、加盟總部 LINE、50 坪空間、公司名;頁尾是門市地址,不收", () => {
    expect(parse(peterlaiAdapter, peterlaiHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 50, max: 50 },
      contacts: { phone: "02-2911-1337", line: "https://lin.ee/Y2VThXc", email: "service@peterlai.com.tw", formUrl: null },
      companyName: "賴世雄智網文教股份有限公司",
    });
  });

  test("UNIT-05 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", () => {
    const errorPage = "<html><body><h1>404 找不到頁面</h1></body></html>";
    const adapters: Record<string, BrandAdapter> = {
      mpmmath: mpmmathAdapter,
      sesamevillage: sesamevillageAdapter,
      tact: tactAdapter,
      eagletw: eagletwAdapter,
      jaouyang: jaouyangAdapter,
      royalelite: royaleliteAdapter,
      hellomosaandnasa: hellomosaandnasaAdapter,
      dannykids: dannykidsAdapter,
      "yfct-malatang": yfctMalatangAdapter,
      daruton: darutonAdapter,
      yihotpot: yihotpotAdapter,
      yilexilaundry: yilexilaundryAdapter,
      "ez-laundry": ezLaundryAdapter,
      "alliance-laundry": allianceLaundryAdapter,
      ruby: rubyAdapter,
      peterlai: peterlaiAdapter,
    };
    for (const [id, adapter] of Object.entries(adapters)) {
      const result = adapter(errorPage, ADAPTER_CONTEXT);
      expect(result.status, id).toBe("error");
      if (result.status === "error") expect(result.error.code, id).toBe("PARSE_FAILED");
    }
  });
});
