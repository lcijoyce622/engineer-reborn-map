import { describe, expect, test } from "vitest";
import { austinenglishFeePage } from "../../crawler/feePages/austinenglish";
import { chingshinFeePage } from "../../crawler/feePages/chingshin";
import { ejeFeePage } from "../../crawler/feePages/eje";
import { giraffeFeePage } from "../../crawler/feePages/giraffe";
import { jaouyangFeePage } from "../../crawler/feePages/jaouyang";
import { kumonKmFeePage } from "../../crawler/feePages/kumon-km";
import { okmartFeePage } from "../../crawler/feePages/okmart";
import { sevenElevenFeePage } from "../../crawler/feePages/seven-eleven";
import { simplemartretailFeePage } from "../../crawler/feePages/simplemartretail";
import { teashop168FeePage } from "../../crawler/feePages/teashop168";
import { tomatoCoFeePage } from "../../crawler/feePages/tomato-co";
import { wuTauFeePage } from "../../crawler/feePages/wu-tau";
import { yilexilaundryFeePage } from "../../crawler/feePages/yilexilaundry";
import type { FeeAdapter } from "../../crawler/types";
import austinenglishHtml from "../fixtures/crawler/fee-austinenglish.html?raw";
import chingshinHtml from "../fixtures/crawler/fee-chingshin.html?raw";
import ejeHtml from "../fixtures/crawler/fee-eje.html?raw";
import giraffeHtml from "../fixtures/crawler/fee-giraffe.html?raw";
import jaouyangHtml from "../fixtures/crawler/fee-jaouyang.html?raw";
import kumonKmHtml from "../fixtures/crawler/fee-kumon-km.html?raw";
import okmartHtml from "../fixtures/crawler/fee-okmart.html?raw";
import sevenElevenHtml from "../fixtures/crawler/fee-seven-eleven.html?raw";
import simplemartretailHtml from "../fixtures/crawler/fee-simplemartretail.html?raw";
import teashop168Html from "../fixtures/crawler/fee-teashop168.html?raw";
import tomatoCoHtml from "../fixtures/crawler/fee-tomato-co.html?raw";
import wuTauHtml from "../fixtures/crawler/fee-wu-tau.html?raw";
import yilexilaundryHtml from "../fixtures/crawler/fee-yilexilaundry.html?raw";
import { ADAPTER_CONTEXT } from "./crawler-helpers";

const ok = (fees: object, feeNoteText: string | null = null) => ({ status: "ok", value: { fees, feeNoteText } });

describe("UNIT-12 費用頁解析規則", () => {
  test("UNIT-12 seven-eleven 取特許加盟欄的加盟金、履約擔保、裝潢費用", () => {
    expect(sevenElevenFeePage(sevenElevenHtml, ADAPTER_CONTEXT)).toEqual(
      ok({
        franchiseFee: { raw: "30萬元(未稅)", min: 300000, max: 300000, period: "once" },
        deposit: { raw: "現金60萬元或以價值150萬元不動產設定抵押", min: 600000, max: 600000, period: "once" },
        fitout: { raw: "180萬元起 (依坪數大小而定)", min: 1800000, max: null, period: "once" },
      }),
    );
  });

  test("UNIT-12 okmart 取特許加盟欄的加盟金、履約擔保、店舖裝潢", () => {
    expect(okmartFeePage(okmartHtml, ADAPTER_CONTEXT)).toEqual(
      ok({
        franchiseFee: { raw: "新台幣30萬(未稅)，可享當期加盟金優惠。 (加盟契約期滿或終止不退還)", min: 300000, max: 300000, period: "once" },
        deposit: { raw: "下列方式擇一即可(※契約期滿退還)1.現金60萬2.以價值150萬元之不動產設定", min: 600000, max: 600000, period: "once" },
        fitout: { raw: "約90～120萬元", min: 900000, max: 1200000, period: "once" },
      }),
    );
  });

  test("UNIT-12 simplemartretail 取特許加盟欄的加盟金、履約擔保品、裝潢費用", () => {
    expect(simplemartretailFeePage(simplemartretailHtml, ADAPTER_CONTEXT)).toEqual(
      ok({
        franchiseFee: { raw: "30萬元", min: 300000, max: 300000, period: "once" },
        deposit: { raw: "新台幣40萬元整(營業期間給付利息)", min: 400000, max: 400000, period: "once" },
        fitout: { raw: "150萬元~180萬元(依實際施工情況而定)", min: 1500000, max: 1800000, period: "once" },
      }),
    );
  });

  test("UNIT-12 kumon-km 加盟金、保證金、權利金預付、總投資", () => {
    expect(kumonKmFeePage(kumonKmHtml, ADAPTER_CONTEXT)).toEqual(
      ok({
        franchiseFee: { raw: "30萬初始加盟金，凡是完成簽約者享有加盟金16萬", min: 160000, max: 300000, period: "once" },
        deposit: { raw: "10萬", min: 100000, max: 100000, period: "once" },
        royalty: { raw: "5萬", min: 50000, max: 50000, period: "once" },
        totalInvestment: { raw: "約150萬元", min: 1500000, max: 1500000, period: "once" },
      }),
    );
  });

  test("UNIT-12 teashop168 Q&A 的 250 萬起放總投資", () => {
    expect(teashop168FeePage(teashop168Html, ADAPTER_CONTEXT)).toEqual(
      ok({ totalInvestment: { raw: "250萬起", min: 2500000, max: null, period: "once" } }),
    );
  });

  test("UNIT-12 jaouyang 加盟金、保證金、裝潢、初期投資", () => {
    expect(jaouyangFeePage(jaouyangHtml, ADAPTER_CONTEXT)).toEqual(
      ok({
        franchiseFee: { raw: "30萬", min: 300000, max: 300000, period: "once" },
        deposit: { raw: "5萬", min: 50000, max: 50000, period: "once" },
        fitout: { raw: "20-30 萬", min: 200000, max: 300000, period: "once" },
        totalInvestment: { raw: "50-60 萬", min: 500000, max: 600000, period: "once" },
      }),
    );
  });

  test("UNIT-12 austinenglish 啟動資金放總投資、營收 0 抽成記為免權利金", () => {
    expect(austinenglishFeePage(austinenglishHtml, ADAPTER_CONTEXT)).toEqual(
      ok({
        totalInvestment: { raw: "新台幣 300 萬元", min: 3000000, max: 3000000, period: "once" },
        royalty: { raw: "營收 0 抽成", min: 0, max: 0, period: "monthly" },
      }),
    );
  });

  test("UNIT-12 yilexilaundry 免加盟金、投資預算", () => {
    expect(yilexilaundryFeePage(yilexilaundryHtml, ADAPTER_CONTEXT)).toEqual(
      ok({
        franchiseFee: { raw: "完全不用額外再收加盟費用", min: 0, max: 0, period: "once" },
        totalInvestment: { raw: "150萬~200萬", min: 1500000, max: 2000000, period: "once" },
      }),
    );
  });

  test("UNIT-12 giraffe 首年加盟金", () => {
    expect(giraffeFeePage(giraffeHtml, ADAPTER_CONTEXT)).toEqual(
      ok({ franchiseFee: { raw: "35 萬元", min: 350000, max: 350000, period: "once" } }),
    );
  });

  test("UNIT-12 tomato-co 建議總投資額 150 萬以上", () => {
    expect(tomatoCoFeePage(tomatoCoHtml, ADAPTER_CONTEXT)).toEqual(
      ok({ totalInvestment: { raw: "建議總投資額含「營運周轉金」達150萬元以上", min: 1500000, max: null, period: "once" } }),
    );
  });

  test("UNIT-12 chingshin 不回金額,回說明會講解資金那一句", () => {
    const result = chingshinFeePage(chingshinHtml, ADAPTER_CONTEXT);
    expect(result).toEqual(ok({}, "而本公司定期舉辦加盟說明會，詳細講解加盟所需的準備、時程、簽約、受訓、測驗、資金等資訊。"));
    expect(JSON.stringify(result)).not.toContain("0900000000");
  });

  test("UNIT-12 eje 不回金額,回歡迎洽詢那一句", () => {
    expect(ejeFeePage(ejeHtml, ADAPTER_CONTEXT)).toEqual(ok({}, "歡迎來電或來信洽詢。"));
  });

  test("UNIT-12 wu-tau 不回金額,回投資金額請洽各區服務人員", () => {
    expect(wuTauFeePage(wuTauHtml, ADAPTER_CONTEXT)).toEqual(ok({}, "投資金額 / 請洽各區服務人員"));
  });

  const RULES: [string, FeeAdapter][] = [
    ["seven-eleven", sevenElevenFeePage],
    ["okmart", okmartFeePage],
    ["simplemartretail", simplemartretailFeePage],
    ["kumon-km", kumonKmFeePage],
    ["teashop168", teashop168FeePage],
    ["jaouyang", jaouyangFeePage],
    ["austinenglish", austinenglishFeePage],
    ["yilexilaundry", yilexilaundryFeePage],
    ["giraffe", giraffeFeePage],
    ["tomato-co", tomatoCoFeePage],
    ["chingshin", chingshinFeePage],
    ["eje", ejeFeePage],
    ["wu-tau", wuTauFeePage],
  ];

  test.each(RULES)("UNIT-12 %s 收到 404 頁回 PARSE_FAILED", (_id, rule) => {
    const result = rule("<html><body><h1>404 找不到頁面</h1></body></html>", ADAPTER_CONTEXT);
    expect(result.status).toBe("error");
    expect(result).toMatchObject({ error: { code: "PARSE_FAILED" } });
  });
});
