import { describe, expect, test } from "vitest";
import { chiuHsiangAdapter } from "../../crawler/adapters/chiu-hsiang";
import { choucookAdapter } from "../../crawler/adapters/choucook";
import { chuanNiuAdapter } from "../../crawler/adapters/chuan-niu";
import { gloryspaAdapter } from "../../crawler/adapters/gloryspa";
import { hjlAdapter } from "../../crawler/adapters/hjl";
import { justcutsAdapter } from "../../crawler/adapters/justcuts";
import { justteaAdapter } from "../../crawler/adapters/justtea";
import { kxpilatesAdapter } from "../../crawler/adapters/kxpilates";
import { miZhuanAdapter } from "../../crawler/adapters/mi-zhuan";
import { nantaiwanAdapter } from "../../crawler/adapters/nantaiwan";
import { pizzarockAdapter } from "../../crawler/adapters/pizzarock";
import { seefaAdapter } from "../../crawler/adapters/seefa";
import { sweetydotAdapter } from "../../crawler/adapters/sweetydot";
import { twjdgAdapter } from "../../crawler/adapters/twjdg";
import type { BrandAdapter } from "../../crawler/types";
import chiuHsiangHtml from "../fixtures/crawler/chiu-hsiang.html?raw";
import choucookHtml from "../fixtures/crawler/choucook.html?raw";
import chuanNiuHtml from "../fixtures/crawler/chuan-niu.html?raw";
import gloryspaHtml from "../fixtures/crawler/gloryspa.html?raw";
import hjlHtml from "../fixtures/crawler/hjl.html?raw";
import justcutsHtml from "../fixtures/crawler/justcuts.html?raw";
import justteaHtml from "../fixtures/crawler/justtea.html?raw";
import kxpilatesHtml from "../fixtures/crawler/kxpilates.html?raw";
import miZhuanHtml from "../fixtures/crawler/mi-zhuan.html?raw";
import nantaiwanHtml from "../fixtures/crawler/nantaiwan.html?raw";
import pizzarockHtml from "../fixtures/crawler/pizzarock.html?raw";
import seefaHtml from "../fixtures/crawler/seefa.html?raw";
import sweetydotHtml from "../fixtures/crawler/sweetydot.html?raw";
import twjdgHtml from "../fixtures/crawler/twjdg.html?raw";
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

describe("UNIT-05 解析規則(第 9 批 14 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 sweetydot 加盟專線(括號區碼寫法)、LINE", () => {
    expect(parse(sweetydotAdapter, sweetydotHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "02-2275-1181", line: "https://line.me/R/ti/p/@672jydak" },
    });
  });

  test("UNIT-05 mi-zhuan 只有 email;創業專線是手機、LINE ID 不是連結,不收", () => {
    const value = parse(miZhuanAdapter, miZhuanHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { ...NO_CONTACTS, email: "mizhuan2019@gmail.com" } });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 choucook 0800 電話、加盟諮詢連結(相對網址照原樣)、頁尾地址;email 被擋信隱藏,不收", () => {
    expect(parse(choucookAdapter, choucookHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "0800-523999", formUrl: "/contact/" },
      hqAddress: "桃園市龜山區民生北路一段40之2號1樓之14",
    });
  });

  test("UNIT-05 twjdg LINE、聯絡信箱;加盟專線是手機不收", () => {
    const value = parse(twjdgAdapter, twjdgHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, line: "https://lin.ee/ywqMGsS", email: "huangiwei0311@gmail.com" },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 chuan-niu 0800 電話、LINE、email、立即洽詢連結;裝潢坪數是店面規劃,不當坪數", () => {
    expect(parse(chuanNiuAdapter, chuanNiuHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "0800-600-690",
        line: "https://page.line.me/984hwlus",
        email: "chuanniu2017@gmail.com",
        formUrl: "https://www.chuan-niu.com/paper/contact_index.php?title_id=14896",
      },
    });
  });

  test("UNIT-05 justtea 頁尾加盟專線、地址、公司名", () => {
    expect(parse(justteaAdapter, justteaHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, phone: "03-3570580" },
      hqAddress: "桃園市桃園區中正路743號",
      companyName: "六兄弟實業股份有限公司",
    });
  });

  test("UNIT-05 nantaiwan 免保證金、免權利金、0800 電話、LINE、email、說明會報名表單、地址、公司名;46.8 萬沒寫是什麼費用,不收", () => {
    expect(parse(nantaiwanAdapter, nantaiwanHtml)).toEqual({
      ...EMPTY,
      fees: {
        deposit: { raw: "免保證金", min: 0, max: 0, period: "once" },
        royalty: { raw: "免權利金", min: 0, max: 0, period: "monthly" },
      },
      contacts: {
        phone: "0800-220-168",
        line: "https://line.me/R/ti/p/@208zjmyo?from=page&searchId=208zjmyo",
        email: "nantaiwan@gmail.com",
        formUrl: "https://nantaiwan.com.tw/sign-up/",
      },
      hqAddress: "台南市仁德區中正路三段107號",
      companyName: "仲偉企業股份有限公司",
    });
  });

  test("UNIT-05 gloryspa 加盟郵件、頁尾地址;客服專線不是加盟專線,不收;集團歷程裡的公司名不確定哪家是加盟總部,不收", () => {
    expect(parse(gloryspaAdapter, gloryspaHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, email: "glory0800@gmail.com" },
      hqAddress: "北市南京東路一段24號9樓",
    });
  });

  test("UNIT-05 seefa 聯繫加盟的 LINE", () => {
    expect(parse(seefaAdapter, seefaHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, line: "https://line.me/R/ti/p/@187lhyjp" },
    });
  });

  test("UNIT-05 justcuts 台灣的加盟詢問表單(相對網址照原樣)", () => {
    expect(parse(justcutsAdapter, justcutsHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, formUrl: "/franchise-enquiry-form" },
    });
  });

  test("UNIT-05 kxpilates 加盟／合作提案信箱(不是客服信箱)", () => {
    expect(parse(kxpilatesAdapter, kxpilatesHtml)).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, email: "info@kxpilates.com.tw" },
    });
  });

  test("UNIT-05 hjl LINE、email;電話是手機不收,地址沒寫門牌號碼不收,頁內表單連結不收", () => {
    const value = parse(hjlAdapter, hjlHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, line: "https://line.me/R/ti/p/~alex19871024", email: "t221322000@gmail.com" },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 pizzarock 裝潢設備(中文數字,只留原文)、權利金(營業額百分比,只留原文)、第一個 email", () => {
    expect(parse(pizzarockAdapter, pizzarockHtml)).toEqual({
      ...EMPTY,
      fees: {
        fitout: { raw: "約為新台幣⼆百萬元～四百萬元", min: null, max: null, period: "once" },
        royalty: { raw: "營業額之4%", min: null, max: null, period: "monthly" },
      },
      contacts: { ...NO_CONTACTS, email: "ruby.lai@pizzarock.com.tw" },
    });
  });

  test("UNIT-05 chiu-hsiang 只取雞大爺那張卡的 LINE(不拿導覽列、其他品牌的)、公司名;加盟專線是手機不收", () => {
    const value = parse(chiuHsiangAdapter, chiuHsiangHtml);
    expect(value).toEqual({
      ...EMPTY,
      contacts: { ...NO_CONTACTS, line: "https://line.me/R/ti/p/@rpo0040s" },
      companyName: "久香食品有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", () => {
    const errorPage = "<html><body><h1>404 找不到頁面</h1></body></html>";
    const adapters: Record<string, BrandAdapter> = {
      sweetydot: sweetydotAdapter,
      "mi-zhuan": miZhuanAdapter,
      choucook: choucookAdapter,
      twjdg: twjdgAdapter,
      "chuan-niu": chuanNiuAdapter,
      justtea: justteaAdapter,
      nantaiwan: nantaiwanAdapter,
      gloryspa: gloryspaAdapter,
      seefa: seefaAdapter,
      justcuts: justcutsAdapter,
      kxpilates: kxpilatesAdapter,
      hjl: hjlAdapter,
      pizzarock: pizzarockAdapter,
      "chiu-hsiang": chiuHsiangAdapter,
    };
    for (const [id, adapter] of Object.entries(adapters)) {
      const result = adapter(errorPage, ADAPTER_CONTEXT);
      expect(result.status, id).toBe("error");
      if (result.status === "error") expect(result.error.code, id).toBe("PARSE_FAILED");
    }
  });
});
