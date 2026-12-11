import { describe, expect, test } from "vitest";
import { shangyulinAdapter } from "../../crawler/adapters/shangyulin";
import { kungfuteaAdapter } from "../../crawler/adapters/kungfutea";
import { teashop168Adapter } from "../../crawler/adapters/teashop168";
import { damingteaAdapter } from "../../crawler/adapters/damingtea";
import { hechalouteaAdapter } from "../../crawler/adapters/hechaloutea";
import { guijiGroupAdapter } from "../../crawler/adapters/guiji-group";
import { brianblackteaAdapter } from "../../crawler/adapters/brianblacktea";
import { aniceholidayAdapter } from "../../crawler/adapters/aniceholiday";
import { liketeashopAdapter } from "../../crawler/adapters/liketeashop";
import { chanungAdapter } from "../../crawler/adapters/chanung";
import { onezoteaAdapter } from "../../crawler/adapters/onezotea";
import { perfectlifeTeashopAdapter } from "../../crawler/adapters/perfectlife-teashop";
import { taiwan7teaAdapter } from "../../crawler/adapters/taiwan7tea";
import { kingTeaAdapter } from "../../crawler/adapters/king-tea";
import { ikiwiTeaAdapter } from "../../crawler/adapters/ikiwi-tea";
import { itsoteaAdapter } from "../../crawler/adapters/itsotea";
import type { BrandAdapter } from "../../crawler/types";
import shangyulinHtml from "../fixtures/crawler/shangyulin.html?raw";
import kungfuteaHtml from "../fixtures/crawler/kungfutea.html?raw";
import teashop168Html from "../fixtures/crawler/teashop168.html?raw";
import damingteaHtml from "../fixtures/crawler/damingtea.html?raw";
import hechalouteaHtml from "../fixtures/crawler/hechaloutea.html?raw";
import guijiGroupHtml from "../fixtures/crawler/guiji-group.html?raw";
import brianblackteaHtml from "../fixtures/crawler/brianblacktea.html?raw";
import aniceholidayHtml from "../fixtures/crawler/aniceholiday.html?raw";
import liketeashopHtml from "../fixtures/crawler/liketeashop.html?raw";
import chanungHtml from "../fixtures/crawler/chanung.html?raw";
import onezoteaHtml from "../fixtures/crawler/onezotea.html?raw";
import perfectlifeTeashopHtml from "../fixtures/crawler/perfectlife-teashop.html?raw";
import taiwan7teaHtml from "../fixtures/crawler/taiwan7tea.html?raw";
import kingTeaHtml from "../fixtures/crawler/king-tea.html?raw";
import ikiwiTeaHtml from "../fixtures/crawler/ikiwi-tea.html?raw";
import itsoteaHtml from "../fixtures/crawler/itsotea.html?raw";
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

describe("UNIT-05 解析規則(第四批 16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 shangyulin 加盟專線(0800)和總店地址;表單在頁面內沒有網址", () => {
    const value = parse(shangyulinAdapter, shangyulinHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: "0800898171", line: null, email: null, formUrl: null }, hqAddress: "台南市新市區仁愛街215號" });
  });

  test("UNIT-05 kungfutea 總部電話、地址、Google 表單", () => {
    const value = parse(kungfuteaAdapter, kungfuteaHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: "04-2350-1166", line: null, email: null, formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfFX2BlSkbT1ypmh750UZZPSrGnFo0cmWTZY1oY7QXrWs3WAQ/viewform?usp=header" }, hqAddress: "臺中市北屯區崇德十路二段488號" });
  });

  test("UNIT-05 teashop168 頁尾的公司名、地址、電話、LINE,加盟開店申請表單(相對網址照原樣)", () => {
    const value = parse(teashop168Adapter, teashop168Html);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: "04-2206-5533", line: "https://line.me/ti/p/%40xat.0000141033.grz", email: null, formUrl: "../affiliate/form.php" }, hqAddress: "台中市北區民權路474號", companyName: "方圓國際事業股份有限公司" });
  });

  test("UNIT-05 damingtea 只有 email", () => {
    const value = parse(damingteaAdapter, damingteaHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: null, line: null, email: "damingteaservice@gmail.com", formUrl: null } });
  });

  test("UNIT-05 hechaloutea 加盟官方 LINE(不是客服 LINE)、官方 email、台灣加盟表單(不是海外)", () => {
    const value = parse(hechalouteaAdapter, hechalouteaHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: null, line: "https://lin.ee/qANEO3b", email: "hechaloutea@gmail.com", formUrl: "https://forms.gle/Lidcm1ptvUeV5gJP6" } });
  });

  test("UNIT-05 guiji-group 只有 LINE;表單在頁面內沒有網址", () => {
    const value = parse(guijiGroupAdapter, guijiGroupHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: null, line: "https://page.line.me/173ydpng", email: null, formUrl: null } });
  });

  test("UNIT-05 brianblacktea 加盟 email、聯絡資料表格(相對網址);電話都是手機不收,地址是專賣店不收", () => {
    const value = parse(brianblackteaAdapter, brianblackteaHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: null, line: null, email: "brianblacktea244@gmail.com", formUrl: "contact-tchinese.html" } });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 aniceholiday 表單說明寫的加盟金 350 萬;預算選項不是費用不收", () => {
    const value = parse(aniceholidayAdapter, aniceholidayHtml);
    expect(value).toEqual({ ...EMPTY, fees: { franchiseFee: { raw: "350萬", min: 3500000, max: 3500000, period: "once" } } });
  });

  test("UNIT-05 liketeashop 總機和 email;加盟專線是手機不收", () => {
    const value = parse(liketeashopAdapter, liketeashopHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: "04-2422-6600", line: null, email: "liketeashop.service@gmail.com", formUrl: null } });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 chanung 頁尾的電話、email、地址;加盟申請書是 Word 檔不當表單", () => {
    const value = parse(chanungAdapter, chanungHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: "07-3544735", line: null, email: "service@chanung.com.tw", formUrl: null }, hqAddress: "高雄市大社區旗楠路82號" });
  });

  test("UNIT-05 onezotea email 和加盟諮詢頁;總部專線是國際格式不收,地址只在地圖連結裡不收", () => {
    const value = parse(onezoteaAdapter, onezoteaHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: null, line: null, email: "playbobatea@gmail.com", formUrl: "/franchise/contact-us.html" } });
  });

  test("UNIT-05 perfectlife-teashop 電話、email、地址、加盟表單填寫", () => {
    const value = parse(perfectlifeTeashopAdapter, perfectlifeTeashopHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: "04-23215359", line: null, email: "2020perfectlife@gmail.com", formUrl: "https://pse.is/3tcbv8" }, hqAddress: "台中市西區精誠路21號" });
  });

  test("UNIT-05 taiwan7tea 頁尾電話、email、地址(含樓層)、LINE、加盟表單頁", () => {
    const value = parse(taiwan7teaAdapter, taiwan7teaHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: "02-8511-2008", line: "https://page.line.me/seo6929j?openQrModal=true", email: "taiwan.seventea@gmail.com", formUrl: "https://www.taiwan7tea.com.tw/eforms.php?lang=tw&tb=1" }, hqAddress: "新北市三重區光復路一段85號8樓" });
  });

  test("UNIT-05 king-tea 只有頁尾地址;電話是手機、LINE 是分享連結都不收", () => {
    const value = parse(kingTeaAdapter, kingTeaHtml);
    expect(value).toEqual({ ...EMPTY, hqAddress: "台中市大里區東榮路一段108號" });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 ikiwi-tea LINE(http 原樣)和加盟申請頁", () => {
    const value = parse(ikiwiTeaAdapter, ikiwiTeaHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: null, line: "http://line.me/ti/p/%40uuh7039v", email: null, formUrl: "contact2.php" } });
  });

  test("UNIT-05 itsotea 頁尾地址、LINE、申請加盟頁(不是區域授權)", () => {
    const value = parse(itsoteaAdapter, itsoteaHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { phone: null, line: "https://lin.ee/jHRULic", email: null, formUrl: "join_apply.php" }, hqAddress: "台南市中西區民族路二段222號" });
  });

  test.each(Object.entries({
      "shangyulin": shangyulinAdapter,
      "kungfutea": kungfuteaAdapter,
      "teashop168": teashop168Adapter,
      "damingtea": damingteaAdapter,
      "hechaloutea": hechalouteaAdapter,
      "guiji-group": guijiGroupAdapter,
      "brianblacktea": brianblackteaAdapter,
      "aniceholiday": aniceholidayAdapter,
      "liketeashop": liketeashopAdapter,
      "chanung": chanungAdapter,
      "onezotea": onezoteaAdapter,
      "perfectlife-teashop": perfectlifeTeashopAdapter,
      "taiwan7tea": taiwan7teaAdapter,
      "king-tea": kingTeaAdapter,
      "ikiwi-tea": ikiwiTeaAdapter,
      "itsotea": itsoteaAdapter,
  } as Record<string, BrandAdapter>))("UNIT-05 %s 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", (id, adapter) => {
    const result = adapter("<html><body><h1>404 找不到頁面</h1></body></html>", ADAPTER_CONTEXT);
    expect(result.status, id).toBe("error");
    if (result.status === "error") expect(result.error.code, id).toBe("PARSE_FAILED");
  });
});
