import { describe, expect, test } from "vitest";
import { allRedAdapter } from "../../crawler/adapters/all-red";
import { georgpeckAdapter } from "../../crawler/adapters/georgpeck";
import { truewin2018Adapter } from "../../crawler/adapters/truewin2018";
import { zhckuoAdapter } from "../../crawler/adapters/zhckuo";
import { long2001Adapter } from "../../crawler/adapters/long2001";
import { chickaronAdapter } from "../../crawler/adapters/chickaron";
import { redorangeFireAdapter } from "../../crawler/adapters/redorange-fire";
import { zhahunAdapter } from "../../crawler/adapters/zhahun";
import { cpfc2001Adapter } from "../../crawler/adapters/cpfc2001";
import { redorangeBrunchAdapter } from "../../crawler/adapters/redorange-brunch";
import { twjspAdapter } from "../../crawler/adapters/twjsp";
import { onenjoyAdapter } from "../../crawler/adapters/onenjoy";
import { tomatoCoAdapter } from "../../crawler/adapters/tomato-co";
import { oopsfoodyAdapter } from "../../crawler/adapters/oopsfoody";
import { myHitoAdapter } from "../../crawler/adapters/my-hito";
import { cometrueCoffeeAdapter } from "../../crawler/adapters/cometrue-coffee";
import type { BrandAdapter } from "../../crawler/types";
import allRedHtml from "../fixtures/crawler/all-red.html?raw";
import georgpeckHtml from "../fixtures/crawler/georgpeck.html?raw";
import truewin2018Html from "../fixtures/crawler/truewin2018.html?raw";
import zhckuoHtml from "../fixtures/crawler/zhckuo.html?raw";
import long2001Html from "../fixtures/crawler/long2001.html?raw";
import chickaronHtml from "../fixtures/crawler/chickaron.html?raw";
import redorangeFireHtml from "../fixtures/crawler/redorange-fire.html?raw";
import zhahunHtml from "../fixtures/crawler/zhahun.html?raw";
import cpfc2001Html from "../fixtures/crawler/cpfc2001.html?raw";
import redorangeBrunchHtml from "../fixtures/crawler/redorange-brunch.html?raw";
import twjspHtml from "../fixtures/crawler/twjsp.html?raw";
import onenjoyHtml from "../fixtures/crawler/onenjoy.html?raw";
import tomatoCoHtml from "../fixtures/crawler/tomato-co.html?raw";
import oopsfoodyHtml from "../fixtures/crawler/oopsfoody.html?raw";
import myHitoHtml from "../fixtures/crawler/my-hito.html?raw";
import cometrueCoffeeHtml from "../fixtures/crawler/cometrue-coffee.html?raw";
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

describe("UNIT-05 解析規則(第 c5 批 16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 all-red 只有公司名(加盟頁沒有金額、聯絡方式)", () => {
    expect(parse(allRedAdapter, allRedHtml)).toEqual({ ...EMPTY, companyName: "全紅餐飲有限公司" });
  });

  test("UNIT-05 georgpeck 只收台灣加盟專線 0800(國際專線不是市話格式)", () => {
    expect(parse(georgpeckAdapter, georgpeckHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "0800-006-118" },
    });
  });

  test("UNIT-05 truewin2018 公司名、地址、電話、email、表單;LINE 取 https 的那個", () => {
    expect(parse(truewin2018Adapter, truewin2018Html)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "02-24270662",
        line: "https://liff.line.me/1645278921-kWRPP32q/?accountId=truewin",
        email: "truewin1983@gmail.com",
        formUrl: "https://forms.gle/xfqHwFBxJmGUx9Zw5",
      },
      hqAddress: "基隆市中正區義一路2號8樓",
      companyName: "昱恩國際餐飲股份有限公司",
    });
  });

  test("UNIT-05 zhckuo 兩種店型取第一個(攤車型)的創業金和坪數;免權利金、免保證金;專線是手機不收", () => {
    const value = parse(zhckuoAdapter, zhckuoHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        royalty: { raw: "免權利金", min: 0, max: 0, period: "monthly" },
        deposit: { raw: "免保證金", min: 0, max: 0, period: "once" },
        totalInvestment: { raw: "668,000元", min: 668000, max: 668000, period: "once" },
      },
      areaPing: { min: 3.5, max: null },
      contacts: {
        ...NO_CONTACTS,
        email: "rs863008@gmail.com",
        formUrl: "https://www.zhckuo.com/paper/contact_index.php?title_id=14046",
      },
      hqAddress: "高雄市仁武區中正路174號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 long2001 只有加盟表單;窗口都是手機不收;被隱藏的公司區塊不收", () => {
    const value = parse(long2001Adapter, long2001Html);
    expect(value).toEqual({ ...EMPTY, contacts: { ...NO_CONTACTS, formUrl: "https://forms.gle/p5dqB4Ewfd7VH1GP7" } });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 chickaron 國內加盟坪數、收企劃書的 email;表單在頁面內沒有網址", () => {
    expect(parse(chickaronAdapter, chickaronHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 20, max: null },
      contacts: { ...NO_CONTACTS, email: "ahweichu1991@gmail.com" },
    });
  });

  test("UNIT-05 redorange-fire 限時 0 加盟金、0 權利金、36 萬設備;加盟專線 0800;公司名去掉年份", () => {
    expect(parse(redorangeFireAdapter, redorangeFireHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "0加盟金", min: 0, max: 0, period: "once" },
        royalty: { raw: "0權利金", min: 0, max: 0, period: "monthly" },
        fitout: { raw: "36萬開店全設備", min: 360000, max: 360000, period: "once" },
      },
      contacts: { ...NO_CONTACTS, phone: "0800-383-868" },
      companyName: "酷橘子有限公司",
    });
  });

  test("UNIT-05 zhahun 只有頁尾地址;專線是手機、email 被 Cloudflare 隱藏,不收", () => {
    const value = parse(zhahunAdapter, zhahunHtml);
    expect(value).toEqual({ ...EMPTY, hqAddress: "彰化縣彰化市中正路一段383號" });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 cpfc2001 餐車式的加盟金(含權利金)、保證金、設備、總金額;專線是手機、總店位置不收", () => {
    const value = parse(cpfc2001Adapter, cpfc2001Html);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "權利金與加盟金18萬9千(含稅)", min: 189000, max: 189000, period: "once" },
        deposit: { raw: "10萬", min: 100000, max: 100000, period: "once" },
        fitout: { raw: "30萬", min: 300000, max: 300000, period: "once" },
        totalInvestment: { raw: "約為83~88萬", min: 830000, max: 880000, period: "once" },
      },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 redorange-brunch 加盟專線 0800 和公司名;表單是內嵌的不收", () => {
    expect(parse(redorangeBrunchAdapter, redorangeBrunchHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "0800-383-868" },
      companyName: "酷橘子有限公司",
    });
  });

  test("UNIT-05 twjsp 總部地址、創業輔導專線(不是傳真)、email、我要加盟頁", () => {
    expect(parse(twjspAdapter, twjspHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "0800-050-938",
        line: null,
        email: "jsp.com@msa.hinet.net",
        formUrl: "https://www.twjsp.com.tw/franchise",
      },
      hqAddress: "新北市土城區永豐路195巷18號",
    });
  });

  test("UNIT-05 onenjoy 加盟專線、email、頁尾地址、加盟表單", () => {
    expect(parse(onenjoyAdapter, onenjoyHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "0800-025-998",
        line: null,
        email: "onenjoywjs@gmail.com",
        formUrl: "https://onenjoy.com.tw/franchisee-join-us-enquiry/apply",
      },
      hqAddress: "新北市樹林區備內街52-2號",
    });
  });

  test("UNIT-05 tomato-co LINE 加盟帳號、國內加盟申請頁(相對網址照原樣);洽詢電話是手機不收", () => {
    const value = parse(tomatoCoAdapter, tomatoCoHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, line: "https://lin.ee/wUkp6ye", formUrl: "/國內加盟申請" },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 oopsfoody 電話、LINE、email、頁尾地址、加盟表單", () => {
    expect(parse(oopsfoodyAdapter, oopsfoodyHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "03-561-5678",
        line: "https://page.line.me/491rkjco",
        email: "Oopsfoody2022@gmail.com",
        formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfdu7dpAtmUX4CxNBxEHaaOF2NqfYdTebQRqSWlMANmfnKkbA/viewform",
      },
      hqAddress: "新竹市東區振興路83號",
    });
  });

  test("UNIT-05 my-hito 加盟專線 0800、LINE、立即加盟表單", () => {
    expect(parse(myHitoAdapter, myHitoHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "0800-386-389",
        line: "https://liff.line.me/1645278921-kWRPP32q/?accountId=znm3726g",
        email: null,
        formUrl: "https://my-hito.com.tw/join-form",
      },
    });
  });

  test("UNIT-05 cometrue-coffee 頁面內容靠 JavaScript 產生,只收得到頁尾的公司名", () => {
    expect(parse(cometrueCoffeeAdapter, cometrueCoffeeHtml)).toEqual({ ...EMPTY, companyName: "成真社會企業有限公司" });
  });

  const adapters: [string, BrandAdapter][] = [
    ["all-red", allRedAdapter],
    ["georgpeck", georgpeckAdapter],
    ["truewin2018", truewin2018Adapter],
    ["zhckuo", zhckuoAdapter],
    ["long2001", long2001Adapter],
    ["chickaron", chickaronAdapter],
    ["redorange-fire", redorangeFireAdapter],
    ["zhahun", zhahunAdapter],
    ["cpfc2001", cpfc2001Adapter],
    ["redorange-brunch", redorangeBrunchAdapter],
    ["twjsp", twjspAdapter],
    ["onenjoy", onenjoyAdapter],
    ["tomato-co", tomatoCoAdapter],
    ["oopsfoody", oopsfoodyAdapter],
    ["my-hito", myHitoAdapter],
    ["cometrue-coffee", cometrueCoffeeAdapter],
  ];
  test.each(adapters)("UNIT-05 %s 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", (_id, adapter) => {
    const result = adapter("<html><body><h1>404 找不到頁面</h1></body></html>", ADAPTER_CONTEXT);
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error.code).toBe("PARSE_FAILED");
  });
});
