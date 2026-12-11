import { describe, expect, test } from "vitest";
import { anytimefitnessAdapter } from "../../crawler/adapters/anytimefitness";
import { canthelpAdapter } from "../../crawler/adapters/canthelp";
import { chaoruiAdapter } from "../../crawler/adapters/chaorui";
import { comebuy2002Adapter } from "../../crawler/adapters/comebuy2002";
import { curvesAdapter } from "../../crawler/adapters/curves";
import { fishcroissantAdapter } from "../../crawler/adapters/fishcroissant";
import { jeAdapter } from "../../crawler/adapters/je";
import { jourdenessAdapter } from "../../crawler/adapters/jourdeness";
import { kumonKmAdapter } from "../../crawler/adapters/kumon-km";
import { mazuvillageAdapter } from "../../crawler/adapters/mazuvillage";
import { morewarmAdapter } from "../../crawler/adapters/morewarm";
import { ohohYesAdapter } from "../../crawler/adapters/ohoh-yes";
import { oldgodAdapter } from "../../crawler/adapters/oldgod";
import { snapfitnessAdapter } from "../../crawler/adapters/snapfitness";
import { wuTauAdapter } from "../../crawler/adapters/wu-tau";
import { yamahamusicAdapter } from "../../crawler/adapters/yamahamusic";
import type { BrandAdapter } from "../../crawler/types";
import anytimefitnessHtml from "../fixtures/crawler/anytimefitness.html?raw";
import canthelpHtml from "../fixtures/crawler/canthelp.html?raw";
import chaoruiHtml from "../fixtures/crawler/chaorui.html?raw";
import comebuy2002Html from "../fixtures/crawler/comebuy2002.html?raw";
import curvesHtml from "../fixtures/crawler/curves.html?raw";
import fishcroissantHtml from "../fixtures/crawler/fishcroissant.html?raw";
import jeHtml from "../fixtures/crawler/je.html?raw";
import jourdenessHtml from "../fixtures/crawler/jourdeness.html?raw";
import kumonKmHtml from "../fixtures/crawler/kumon-km.html?raw";
import mazuvillageHtml from "../fixtures/crawler/mazuvillage.html?raw";
import morewarmHtml from "../fixtures/crawler/morewarm.html?raw";
import ohohYesHtml from "../fixtures/crawler/ohoh-yes.html?raw";
import oldgodHtml from "../fixtures/crawler/oldgod.html?raw";
import snapfitnessHtml from "../fixtures/crawler/snapfitness.html?raw";
import wuTauHtml from "../fixtures/crawler/wu-tau.html?raw";
import yamahamusicHtml from "../fixtures/crawler/yamahamusic.html?raw";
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

describe("UNIT-05 解析規則(第三批 16 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 curves 加盟專線、LINE;email 被網站加密,不收", () => {
    expect(parse(curvesAdapter, curvesHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "0800-070-887", line: "https://line.me/R/ti/p/@879anewg", email: null, formUrl: null },
    });
  });

  test("UNIT-05 anytimefitness LINE 和 email;預約連結不是表單,不收", () => {
    expect(parse(anytimefitnessAdapter, anytimefitnessHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: null,
        line: "https://line.me/R/ti/p/@affranchisingtw",
        email: "franchisepartnership@anytimefitness.tw",
        formUrl: null,
      },
    });
  });

  test("UNIT-05 morewarm LINE、email、與我聯繫表單、頁尾地址和公司名;兩支電話都是手機不收;三種店型坪數不收", () => {
    const value = parse(morewarmAdapter, morewarmHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: {
        phone: null,
        line: "https://lin.ee/VSuvo2D",
        email: "morewarm.service@gmail.com",
        formUrl: "https://www.surveycake.com/s/qgqqd",
      },
      hqAddress: "彰化縣花壇鄉花壇街397號",
      companyName: "漢欣有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 fishcroissant 加盟金、保證金、創業準備金範圍、加盟電話、email、LINE、頁尾地址;裝潢和器材分開寫,不收", () => {
    expect(parse(fishcroissantAdapter, fishcroissantHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "10萬", min: 100000, max: 100000, period: "once" },
        deposit: { raw: "5萬", min: 50000, max: 50000, period: "once" },
        totalInvestment: { raw: "39～79 萬元", min: 390000, max: 790000, period: "once" },
      },
      contacts: {
        phone: "03-5331781",
        line: "https://line.me/ti/p/~@fish-croissant",
        email: "hsiang.sung99@gmail.com",
        formUrl: null,
      },
      hqAddress: "新竹市東區林森路48號",
    });
  });

  test("UNIT-05 mazuvillage 免付費電話和 LINE;表單就在頁面內,沒有網址", () => {
    expect(parse(mazuvillageAdapter, mazuvillageHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "0800-822-654", line: "https://lin.ee/FBZ0cVd", email: null, formUrl: null },
    });
  });

  test("UNIT-05 canthelp 地址、email、電話、LINE、公司名", () => {
    expect(parse(canthelpAdapter, canthelpHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "04-23100680",
        line: "https://page.line.me/canthelp.tw",
        email: "canthelp.tw@gmail.com",
        formUrl: null,
      },
      hqAddress: "台中市西區精誠路237號1樓",
      companyName: "元沏國際股份有限公司",
    });
  });

  test("UNIT-05 chaorui 免加盟金、免權利金算 0 元、台北總公司地址、電話、email;聯絡表單和兩個公司名不收", () => {
    expect(parse(chaoruiAdapter, chaoruiHtml)).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "免加盟金", min: 0, max: 0, period: "once" },
        royalty: { raw: "免權利金", min: 0, max: 0, period: "monthly" },
      },
      contacts: { phone: "02-2278-9660", line: null, email: "sme258@gmail.com", formUrl: null },
      hqAddress: "新北市三重區興德路111-7號12樓",
    });
  });

  test("UNIT-05 wu-tau 總公司電話、頁尾地址和公司名", () => {
    expect(parse(wuTauAdapter, wuTauHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "03-990-3366", line: null, email: null, formUrl: null },
      hqAddress: "宜蘭縣五結鄉五濱路一段18號",
      companyName: "集山實業股份有限公司",
    });
  });

  test("UNIT-05 ohoh-yes 取 A 型創業資金、總部電話(不是傳真)、email、加盟表單、頁尾地址;加盟專線是手機不收", () => {
    const value = parse(ohohYesAdapter, ohohYesHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: { totalInvestment: { raw: "180萬", min: 1800000, max: 1800000, period: "once" } },
      contacts: {
        phone: "04-2495-4183",
        line: null,
        email: "hn85472787@yahoo.com.tw",
        formUrl: "https://www.ohoh-yes.com.tw/zh-tw/join/form",
      },
      hqAddress: "台中市大里區中興路一段2巷17號",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 oldgod 加盟專線、LINE、我要加盟連結(相對網址照原樣)、公司名", () => {
    expect(parse(oldgodAdapter, oldgodHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "02-2999-1008", line: "https://line.me/R/ti/p/%40txi5566q", email: null, formUrl: "/about2/11" },
      companyName: "留鮮覺國際股份有限公司",
    });
  });

  test("UNIT-05 je 班舍 70 坪以上、總公司電話、北區 LINE、立即加盟連結、頁尾地址(沒寫行政區)", () => {
    expect(parse(jeAdapter, jeHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 70, max: null },
      contacts: { phone: "0800-000-091", line: "https://lin.ee/sUs4FNW", email: null, formUrl: "https://reurl.cc/p9AMkr" },
      hqAddress: "台北市信義路4段306號15樓",
    });
  });

  test("UNIT-05 kumon-km 台灣總代理的電話、email、公司名、地址(沒寫行政區);頁面上的連結都不是 LINE", () => {
    expect(parse(kumonKmAdapter, kumonKmHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "0800-738-899", line: null, email: "service@kumon-km.com.tw", formUrl: null },
      hqAddress: "台北市民權西路48號11樓",
      companyName: "孔孟文化事業有限公司",
    });
  });

  test("UNIT-05 yamahamusic 教室至少 40 坪、公司名、0809 免付費諮詢專線", () => {
    expect(parse(yamahamusicAdapter, yamahamusicHtml)).toEqual({
      ...EMPTY,
      areaPing: { min: 40, max: null },
      contacts: { ...NO_CONTACTS, phone: "0809-091-366" },
      companyName: "台灣山葉音樂股份有限公司",
    });
  });

  test("UNIT-05 jourdeness 加盟諮詢專線(分機不收)、加盟 email、LINE", () => {
    expect(parse(jourdenessAdapter, jourdenessHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "04-2292-2999",
        line: "https://lin.ee/XpEBW7L",
        email: "liuwanzhen@jourdeness.com.tw",
        formUrl: null,
      },
    });
  });

  test("UNIT-05 snapfitness 頁面沒有台灣的費用、電話、地址,全空", () => {
    expect(parse(snapfitnessAdapter, snapfitnessHtml)).toEqual(EMPTY);
  });

  test("UNIT-05 comebuy2002 電話、email、LINE(加盟圖片連結)、公司名、頁尾地址(沒寫行政區)", () => {
    expect(parse(comebuy2002Adapter, comebuy2002Html)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "0800-580-668",
        line: "https://line.me/ti/p/hYyLahMCNa",
        email: "eservice@comebuy2002.com.tw",
        formUrl: null,
      },
      hqAddress: "台北市博愛路53號5樓",
      companyName: "長沂國際實業股份有限公司",
    });
  });

  test("UNIT-05 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", () => {
    const errorPage = "<html><body><h1>404 找不到頁面</h1></body></html>";
    const adapters: Record<string, BrandAdapter> = {
      curves: curvesAdapter,
      anytimefitness: anytimefitnessAdapter,
      morewarm: morewarmAdapter,
      fishcroissant: fishcroissantAdapter,
      mazuvillage: mazuvillageAdapter,
      canthelp: canthelpAdapter,
      chaorui: chaoruiAdapter,
      "wu-tau": wuTauAdapter,
      "ohoh-yes": ohohYesAdapter,
      oldgod: oldgodAdapter,
      je: jeAdapter,
      "kumon-km": kumonKmAdapter,
      yamahamusic: yamahamusicAdapter,
      jourdeness: jourdenessAdapter,
      snapfitness: snapfitnessAdapter,
      comebuy2002: comebuy2002Adapter,
    };
    for (const [id, adapter] of Object.entries(adapters)) {
      const result = adapter(errorPage, ADAPTER_CONTEXT);
      expect(result.status, id).toBe("error");
      if (result.status === "error") expect(result.error.code, id).toBe("PARSE_FAILED");
    }
  });
});
