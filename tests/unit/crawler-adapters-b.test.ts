import { describe, expect, test } from "vitest";
import { camaAdapter } from "../../crawler/adapters/cama";
import { citywashAdapter } from "../../crawler/adapters/citywash";
import { erguotoAdapter } from "../../crawler/adapters/erguoto";
import { hongyaAdapter } from "../../crawler/adapters/hongya";
import { layaAdapter } from "../../crawler/adapters/laya";
import { louisaAdapter } from "../../crawler/adapters/louisa";
import { maccAdapter } from "../../crawler/adapters/macc";
import { mejAdapter } from "../../crawler/adapters/mej";
import { qburgerAdapter } from "../../crawler/adapters/qburger";
import { sisterwashAdapter } from "../../crawler/adapters/sisterwash";
import { yellowgirlAdapter } from "../../crawler/adapters/yellowgirl";
import type { BrandAdapter } from "../../crawler/types";
import camaHtml from "../fixtures/crawler/cama.html?raw";
import citywashHtml from "../fixtures/crawler/citywash.html?raw";
import erguotoHtml from "../fixtures/crawler/erguoto.html?raw";
import hongyaHtml from "../fixtures/crawler/hongya.html?raw";
import layaHtml from "../fixtures/crawler/laya.html?raw";
import louisaHtml from "../fixtures/crawler/louisa.html?raw";
import maccHtml from "../fixtures/crawler/macc.html?raw";
import mejHtml from "../fixtures/crawler/mej.html?raw";
import qburgerHtml from "../fixtures/crawler/qburger.html?raw";
import sisterwashHtml from "../fixtures/crawler/sisterwash.html?raw";
import yellowgirlHtml from "../fixtures/crawler/yellowgirl.html?raw";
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

describe("UNIT-05 解析規則(第二批 13 個品牌,用存下來的最小片段)", () => {
  test("UNIT-05 erguoto 只有 email;LINE、電話都是手機號碼,不收", () => {
    const value = parse(erguotoAdapter, erguotoHtml);
    expect(value).toEqual({ ...EMPTY, contacts: { ...NO_CONTACTS, email: "chih999999@gmail.com" } });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 yellowgirl 兩種店型合併成一個總投資和坪數範圍,表單在頁面內沒有網址", () => {
    expect(parse(yellowgirlAdapter, yellowgirlHtml)).toEqual({
      ...EMPTY,
      fees: { totalInvestment: { raw: "NT$160–260 萬、NT$95–160 萬", min: 950000, max: 2600000, period: "once" } },
      areaPing: { min: 6, max: 18 },
      contacts: {
        phone: "05-225-3289",
        line: "https://line.me/R/oaMessage/%40300luyqt/?%E6%88%91%E6%83%B3%E4%BA%86%E8%A7%A3%E5%8A%A0%E7%9B%9F",
        email: null,
        formUrl: null,
      },
    });
  });

  test("UNIT-05 hongya 加盟專線、線上加盟表單(相對網址照原樣)、公司名", () => {
    expect(parse(hongyaAdapter, hongyaHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "0800-068-118", line: null, email: null, formUrl: "/TW/Join/JoinUS" },
      companyName: "弘爺國際企業股份有限公司",
    });
  });

  test("UNIT-05 laya 加盟專線(不是總機)、LINE、email、索取加盟計畫表單、公司名", () => {
    expect(parse(layaAdapter, layaHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "0800-268-998",
        line: "https://lin.ee/BT7MaUP",
        email: "layaservice@sunspark-group.com",
        formUrl: "https://www.join.laya.com.tw/contact-us",
      },
      companyName: "森邦股份有限公司",
    });
  });

  test("UNIT-05 macc 設備金 99.8 萬起、創業專線(不是公司電話)、LINE、線上加盟表單", () => {
    expect(parse(maccAdapter, maccHtml)).toEqual({
      ...EMPTY,
      fees: { fitout: { raw: "99.8萬元起", min: 998000, max: null, period: "once" } },
      contacts: { phone: "0800076077", line: "https://page.line.me/kwj2604e", email: null, formUrl: "franchise.php" },
    });
  });

  test("UNIT-05 qburger 電話、立即加盟表單、公司名;沒寫分直營加盟的總店數不收", () => {
    expect(parse(qburgerAdapter, qburgerHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: "0800-011-188", line: null, email: null, formUrl: "/contact/franchise" },
      companyName: "饗樂餐飲實業股份有限公司",
    });
  });

  test("UNIT-05 cama 電話、email、公司名、LINE、說明與報名表單", () => {
    expect(parse(camaAdapter, camaHtml)).toEqual({
      ...EMPTY,
      contacts: {
        phone: "0800-068-566",
        line: "https://line.me/R/ti/p/@wtd0258v",
        email: "service@camacafe.com",
        formUrl:
          "https://docs.google.com/forms/d/e/1FAIpQLSd0svG1MUkjs0oJQX7FQyWcmhClJWU9r36ClJa6PE7m9qahuQ/viewform",
      },
      companyName: "咖碼股份有限公司",
    });
  });

  test("UNIT-05 louisa 說明會報名表單、LINE;說明會沒寫日期不收", () => {
    expect(parse(louisaAdapter, louisaHtml)).toEqual({
      ...EMPTY,
      contacts: { phone: null, line: "https://lin.ee/xXlOp1m", email: null, formUrl: "https://forms.gle/iL2cmMR3AoisJxZJ9" },
    });
  });

  test("UNIT-05 citywash 免加盟金算 0 元、電話、email、公司名;公司資訊區的地址沒寫總部,不收", () => {
    expect(parse(citywashAdapter, citywashHtml)).toEqual({
      ...EMPTY,
      fees: { franchiseFee: { raw: "免加盟金", min: 0, max: 0, period: "once" } },
      contacts: { phone: "02-2609-8833", line: null, email: "lin.fs@asian168.com.tw", formUrl: null },
      companyName: "宏閩洗衣設備有限公司",
    });
  });

  test("UNIT-05 mej 免加盟金、免權利金、設備加裝潢 300 萬、LINE、email、加盟總部地址、公司名;專線是手機不收", () => {
    const value = parse(mejAdapter, mejHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: {
        franchiseFee: { raw: "免加盟金", min: 0, max: 0, period: "once" },
        royalty: { raw: "免權利金", min: 0, max: 0, period: "monthly" },
        fitout: { raw: "300 萬元", min: 3000000, max: 3000000, period: "once" },
      },
      contacts: { phone: null, line: "https://lin.ee/YLHr3jA", email: "2019mejmej@gmail.com", formUrl: null },
      hqAddress: "台中市大里區東明路166巷1號",
      companyName: "合友安有限公司",
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 sisterwash 寫明 0 元加盟金、LINE、email;加盟專線是手機不收", () => {
    const value = parse(sisterwashAdapter, sisterwashHtml);
    expect(value).toEqual({
      ...EMPTY,
      fees: { franchiseFee: { raw: "0 元", min: 0, max: 0, period: "once" } },
      contacts: { phone: null, line: "https://line.me/ti/p/OtHSgi9biU", email: "nissan158130@gmail.com", formUrl: null },
    });
    expect(JSON.stringify(value)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 找不到加盟區塊(官網改版或抓到錯誤頁)→ PARSE_FAILED", () => {
    const errorPage = "<html><body><h1>404 找不到頁面</h1></body></html>";
    const adapters: Record<string, BrandAdapter> = {
      cama: camaAdapter,
      citywash: citywashAdapter,
      erguoto: erguotoAdapter,
      hongya: hongyaAdapter,
      laya: layaAdapter,
      louisa: louisaAdapter,
      macc: maccAdapter,
      mej: mejAdapter,
      qburger: qburgerAdapter,
      sisterwash: sisterwashAdapter,
      yellowgirl: yellowgirlAdapter,
    };
    for (const [id, adapter] of Object.entries(adapters)) {
      const result = adapter(errorPage, ADAPTER_CONTEXT);
      expect(result.status, id).toBe("error");
      if (result.status === "error") expect(result.error.code, id).toBe("PARSE_FAILED");
    }
  });
});
