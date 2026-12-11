import { describe, expect, test } from "vitest";
import {
  compactAddress,
  dateWithoutYear,
  findAddress,
  findByText,
  findCompanyName,
  findEmail,
  findPhone,
  labelValue,
  lineValueOf,
  linesOf,
  linksOf,
  loadHtml,
  textOf,
} from "../../crawler/html";

describe("UNIT-04 HTML 工具", () => {
  test("<script>、<style> 的字不出現在 textOf", () => {
    const doc = loadHtml(
      "<div>加盟金 30 萬<script>var secret = 'SCRIPT_TEXT';</script><style>.a{color:red}STYLE_TEXT</style><noscript>NOSCRIPT_TEXT</noscript></div>",
    );
    const text = textOf(doc);
    expect(text).toBe("加盟金 30 萬");
    expect(text).not.toContain("SCRIPT_TEXT");
    expect(text).not.toContain("STYLE_TEXT");
    expect(text).not.toContain("NOSCRIPT_TEXT");
  });

  test("&amp; 這類字元還原,連續空白縮成一個空格", () => {
    const doc = loadHtml("<p>A &amp; B&nbsp;&lt;C&gt;</p>\n\n<p>  第二   段 </p>");
    expect(textOf(doc)).toBe("A & B <C> 第二 段");
  });

  test("linksOf 只回有 href 的 a,附上連結文字", () => {
    const doc = loadHtml(
      '<a href="/join">加盟表單</a><a name="top">錨點</a><a href="https://lin.ee/abc"> LINE </a><img src="/x.png"><link href="/style.css">',
    );
    expect(linksOf(doc)).toEqual([
      { href: "/join", text: "加盟表單" },
      { href: "https://lin.ee/abc", text: "LINE" },
    ]);
  });

  test("findByText 回第一個文字符合的最內層元素", () => {
    const doc = loadHtml("<div><p>公司簡介</p><p>加盟專線 02-1234-5678</p><p>加盟專線 0800-000-000</p></div>");
    const el = findByText(doc, /加盟專線/);
    expect(el?.name).toBe("p");
    expect(el ? textOf(el) : null).toBe("加盟專線 02-1234-5678");
    expect(findByText(doc, /不存在/)).toBeNull();
  });

  test("labelValue 取標籤後面的值,到下一個標籤或換行為止", () => {
    expect(labelValue("加盟金:30 萬 保證金:20 萬", /加盟金/)).toBe("30 萬");
    expect(labelValue("加盟金:30 萬 保證金:20 萬", /保證金/)).toBe("20 萬");
    expect(labelValue("加盟金 30 萬\n保證金 20 萬", /加盟金/)).toBe("30 萬");
    expect(labelValue("加盟金:30 萬", /權利金/)).toBeNull();
  });
});

describe("UNIT-04 解析規則共用的欄位工具", () => {
  test("linesOf 依區塊元素和 <br> 分行,空行不留", () => {
    const doc = loadHtml("<div><p>加盟金:30 萬</p><p>保證金<br>10 萬</p><ul><li>A</li><li> </li><li>B</li></ul></div>");
    expect(linesOf(doc)).toEqual(["加盟金:30 萬", "保證金", "10 萬", "A", "B"]);
  });

  test("findPhone 只收市話和 0800,手機丟掉", () => {
    expect(findPhone("加盟專線 (02)2345-6789")).toBe("02-2345-6789");
    expect(findPhone("服務專線:06-2345678")).toBe("06-2345678");
    expect(findPhone("免付費 0800-123-456")).toBe("0800-123-456");
    expect(findPhone("諮詢專線 0809-091-366")).toBe("0809-091-366");
    expect(findPhone("加盟服務專線0917-506776")).toBeNull();
    expect(findPhone("手機 0912345678 市話 04-23456789")).toBe("04-23456789");
    expect(findPhone("電話:(06)-2039131")).toBe("06-2039131");
    expect(findPhone("總部 +886-4-2350-1166")).toBe("04-2350-1166");
    expect(findPhone("+886 912 345 678")).toBeNull();
  });

  test("findEmail 找第一個 email", () => {
    expect(findEmail("E-MAIL : csfc1987@gmail.com 其他")).toBe("csfc1987@gmail.com");
    expect(findEmail("沒有")).toBeNull();
  });

  test("findAddress 找台灣地址(縣市開頭到號)", () => {
    expect(findAddress("地點為台南市總公司(台南市北區育德路520號),確切")).toBe("台南市北區育德路520號");
    expect(findAddress("地址:臺北市中山區中山北路2段61號7樓 電話")).toBe("臺北市中山區中山北路2段61號7樓");
    expect(findAddress("總公司:台北市民權西路48號11樓 電話")).toBe("台北市民權西路48號11樓");
    expect(findAddress("地址:高雄市前鎮區中華五路 696 號 5 樓")).toBe("高雄市前鎮區中華五路696號5樓");
    expect(findAddress("公司地址 台北市中山區中山北路2段61號")).toBe("台北市中山區中山北路2段61號");
    expect(findAddress("地址:807高雄市三民區北平二街16號6樓")).toBe("高雄市三民區北平二街16號6樓");
    expect(findAddress("沒有地址")).toBeNull();
  });

  test("findCompanyName 只收寫明「有限公司」的正式名稱", () => {
    expect(findCompanyName("© 2024 協力旺食品有限公司 版權所有")).toBe("協力旺食品有限公司");
    expect(findCompanyName("全家便利商店股份有限公司")).toBe("全家便利商店股份有限公司");
    expect(findCompanyName("© 2015 清心福全冷飲站 All Rights Reserved")).toBeNull();
  });
});

describe("UNIT-04 解析規則共用的小工具", () => {
  const FETCHED_AT = new Date("2026-12-10T08:00:00.000Z");

  test.each([
    [12, 20, "2026-12-20"],
    [1, 13, "2027-01-13"],
    [11, 1, "2026-11-01"],
    [9, 12, "2027-09-12"],
  ])("dateWithoutYear:抓取日 2026-12-10,%s/%s → %s(比抓取日早 60 天以上算明年)", (month, day, expected) => {
    expect(dateWithoutYear(month, day, FETCHED_AT)).toBe(expected);
  });

  test("lineValueOf:找「標籤：」開頭的那一行,回冒號後面的字", () => {
    expect(lineValueOf(["加盟專線：02-1234-5678", "地址： 臺北市中山區 "], "地址")).toBe("臺北市中山區");
    expect(lineValueOf(["地址:臺北市"], "地址")).toBeNull();
  });

  test("compactAddress:去掉開頭郵遞區號和所有空白", () => {
    expect(compactAddress("114 臺北市 內湖區 瑞光路 1 號")).toBe("臺北市內湖區瑞光路1號");
  });
});
