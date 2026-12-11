import { describe, expect, test } from "vitest";
import { chickiliciousAdapter } from "../../crawler/adapters/chickilicious";
import { chingshinAdapter } from "../../crawler/adapters/chingshin";
import { clwfoodsAdapter } from "../../crawler/adapters/clwfoods";
import { dayungsAdapter } from "../../crawler/adapters/dayungs";
import { fatdfcAdapter } from "../../crawler/adapters/fatdfc";
import { g100Adapter } from "../../crawler/adapters/g100";
import { macuteaAdapter } from "../../crawler/adapters/macutea";
import { okmartAdapter } from "../../crawler/adapters/okmart";
import { sdcAdapter } from "../../crawler/adapters/sdc";
import { sevenElevenAdapter } from "../../crawler/adapters/seven-eleven";
import { teamagichandAdapter } from "../../crawler/adapters/teamagichand";
import type { BrandAdapter } from "../../crawler/types";
import chickiliciousHtml from "../fixtures/crawler/chickilicious.html?raw";
import chingshinHtml from "../fixtures/crawler/chingshin.html?raw";
import clwfoodsHtml from "../fixtures/crawler/clwfoods.html?raw";
import dayungsHtml from "../fixtures/crawler/dayungs.html?raw";
import fatdfcHtml from "../fixtures/crawler/fatdfc.html?raw";
import g100Html from "../fixtures/crawler/g100.html?raw";
import macuteaHtml from "../fixtures/crawler/macutea.html?raw";
import okmartHtml from "../fixtures/crawler/okmart.html?raw";
import sdcHtml from "../fixtures/crawler/sdc.html?raw";
import sevenElevenHtml from "../fixtures/crawler/seven-eleven.html?raw";
import teamagichandHtml from "../fixtures/crawler/teamagichand.html?raw";
import { ADAPTER_CONTEXT } from "./crawler-helpers";

// 片段裡的手機號碼已換成這個假號碼;結果裡不能出現
const FAKE_MOBILE = "0900000000";

const NO_CONTACTS = { phone: null, line: null, email: null, formUrl: null };
const EMPTY = {
  fees: {},
  storeCount: { direct: null, franchise: null },
  areaPing: null,
  briefings: [],
  contacts: NO_CONTACTS,
  hqAddress: null,
  companyName: null,
};

describe("UNIT-05 解析規則(品牌 A 批)", () => {
  test("UNIT-05 chingshin 說明會日期、地點、總公司地址、email;手機專線不收", () => {
    const result = chingshinAdapter(chingshinHtml, ADAPTER_CONTEXT);
    expect(result).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        briefings: [{ date: "2027-01-13", place: "台南市北區育德路520號", url: null }],
        contacts: { ...NO_CONTACTS, email: "csfc1987@gmail.com" },
        hqAddress: "台南市北區育德路520號",
      },
    });
    expect(JSON.stringify(result)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 dayungs 加盟金、保證金、裝潢設備、總投資、坪數、專線、LINE、表單", () => {
    expect(dayungsAdapter(dayungsHtml, ADAPTER_CONTEXT)).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        fees: {
          franchiseFee: { raw: "30萬", min: 300000, max: 300000, period: "once" },
          deposit: { raw: "商業本票100萬元", min: 1000000, max: 1000000, period: "once" },
          fitout: {
            raw: "設備器具120萬(實報實銷);裝潢工程、水電、看板100萬(施工前估價，實報實銷)",
            min: null,
            max: null,
            period: "once",
          },
          totalInvestment: { raw: "250萬", min: 2500000, max: 2500000, period: "once" },
        },
        areaPing: { min: 15, max: null },
        contacts: {
          phone: "0800-393998",
          line: "https://line.me/ti/p/@dayungs_tea",
          email: null,
          formUrl: "https://www.dayungs.com/home/procedure/franchisee_form/",
        },
      },
    });
  });

  test("UNIT-05 macutea 加盟表單(相對網址照原樣)、總部地址", () => {
    expect(macuteaAdapter(macuteaHtml, ADAPTER_CONTEXT)).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        contacts: { ...NO_CONTACTS, formUrl: "franchisee.php" },
        hqAddress: "高雄市左營區文育路72號",
      },
    });
  });

  test("UNIT-05 teamagichand email、加盟諮詢表單;沒寫費用和門市數", () => {
    expect(teamagichandAdapter(teamagichandHtml, ADAPTER_CONTEXT)).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        contacts: { ...NO_CONTACTS, email: "teamagichandservice@gmail.com", formUrl: "../contact/" },
      },
    });
  });

  test("UNIT-05 chickilicious LINE 原始連結、email;手機號碼不收", () => {
    const result = chickiliciousAdapter(chickiliciousHtml, ADAPTER_CONTEXT);
    expect(result).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        contacts: { ...NO_CONTACTS, line: "line://ti/p/~691210dsh", email: "hanma67@yahoo.com.tw" },
      },
    });
    expect(JSON.stringify(result)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 clwfoods 加盟金 0、權利金 0、市話、email、公司名、地址;手機專線不收", () => {
    const result = clwfoodsAdapter(clwfoodsHtml, ADAPTER_CONTEXT);
    expect(result).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        fees: {
          franchiseFee: { raw: "0", min: 0, max: 0, period: "once" },
          royalty: { raw: "0", min: 0, max: 0, period: "once" },
        },
        contacts: { ...NO_CONTACTS, phone: "04-23601112", email: "lihsingchiang01@gmail.com" },
        hqAddress: "台中市北區南京東路二段17號",
        companyName: "協力旺食品有限公司",
      },
    });
    expect(JSON.stringify(result)).not.toContain(FAKE_MOBILE);
  });

  test("UNIT-05 sdc 坪數、電話、LINE、email、地址;費用是圖片所以不收", () => {
    expect(sdcAdapter(sdcHtml, ADAPTER_CONTEXT)).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        areaPing: { min: 10, max: 10 },
        contacts: {
          phone: "04-26765999",
          line: "https://line.me/R/ti/p/%40804zmeqp",
          email: "dxf1001@gmail.com",
          formUrl: null,
        },
        hqAddress: "臺中市大甲區奉化里賢仁路17號",
      },
    });
  });

  test("UNIT-05 fatdfc 加盟門市數、總店地址;海外代理的 email 不收", () => {
    expect(fatdfcAdapter(fatdfcHtml, ADAPTER_CONTEXT)).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        storeCount: { direct: null, franchise: 400 },
        hqAddress: "台中市西屯區烈美街88號",
      },
    });
  });

  test("UNIT-05 okmart 公司地址、公司名;消費者專線不收", () => {
    expect(okmartAdapter(okmartHtml, ADAPTER_CONTEXT)).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        hqAddress: "台北市中山區民權東路三段4號",
        companyName: "富達零售股份有限公司",
      },
    });
  });

  test("UNIT-05 seven-eleven 店面坪數 40 坪以上、申請加盟連結", () => {
    expect(sevenElevenAdapter(sevenElevenHtml, ADAPTER_CONTEXT)).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        areaPing: { min: 40, max: null },
        contacts: { ...NO_CONTACTS, formUrl: "apply.asp" },
      },
    });
  });

  test("UNIT-05 g100 加盟專線、LINE、地址(去掉郵遞區號)、公司名", () => {
    expect(g100Adapter(g100Html, ADAPTER_CONTEXT)).toEqual({
      status: "ok",
      value: {
        ...EMPTY,
        contacts: { ...NO_CONTACTS, phone: "02-87875825", line: "https://lin.ee/mgThq0N" },
        hqAddress: "台北市信義區基隆路一段111號1樓",
        companyName: "一百分股份有限公司",
      },
    });
  });
});

describe("UNIT-05 解析規則(品牌 A 批):找不到加盟區塊代表官網改版", () => {
  const adapters: [string, BrandAdapter][] = [
    ["chingshin", chingshinAdapter],
    ["dayungs", dayungsAdapter],
    ["macutea", macuteaAdapter],
    ["teamagichand", teamagichandAdapter],
    ["chickilicious", chickiliciousAdapter],
    ["clwfoods", clwfoodsAdapter],
    ["sdc", sdcAdapter],
    ["fatdfc", fatdfcAdapter],
    ["okmart", okmartAdapter],
    ["seven-eleven", sevenElevenAdapter],
    ["g100", g100Adapter],
  ];

  test.each(adapters)("UNIT-05 %s 頁面不是加盟頁 → PARSE_FAILED", (_id, adapter) => {
    const result = adapter("<html><body><h1>404 找不到頁面</h1></body></html>", ADAPTER_CONTEXT);
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error.code).toBe("PARSE_FAILED");
  });
});
