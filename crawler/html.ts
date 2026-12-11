/** 解析規則共用的 HTML 小工具:只取文字和連結,不執行、不取 script／style 的內容。 */
import { findAll, findOne } from "domutils";
import { parseDocument } from "htmlparser2";

// 節點型別從 htmlparser2 推出,不直接引用它底下的 domhandler(沒有列在 package.json)
type Document = ReturnType<typeof parseDocument>;
type AnyNode = Document["children"][number];
export type Element = Extract<AnyNode, { type: "tag" | "script" | "style" }>;
type Text = Extract<AnyNode, { type: "text" }>;

function isText(node: AnyNode): node is Text {
  return node.type === "text";
}

function isTag(node: AnyNode): node is Element {
  return node.type === "tag" || node.type === "script" || node.type === "style";
}

const SKIPPED_TAGS = new Set(["script", "style", "noscript"]);
// 值的結尾:換行,或下一個「標籤:」(不超過 8 個字、不以數字開頭,避免把 10:30 當標籤)
const VALUE_END = /\n|\s+[^\s:：\d][^\s:：]{0,7}[:：]/;

export type HtmlNode = Document | AnyNode;

export function loadHtml(html: string): Document {
  return parseDocument(html, { decodeEntities: true });
}

function collectText(node: AnyNode, parts: string[]): void {
  if (isText(node)) {
    parts.push(node.data);
  } else if (isTag(node)) {
    if (SKIPPED_TAGS.has(node.name)) return;
    for (const child of node.children) collectText(child, parts);
  } else if ("children" in node) {
    for (const child of node.children) collectText(child, parts);
  }
}

/** 節點底下的純文字(不含 script、style、noscript);連續空白縮成一個空格 */
export function textOf(node: HtmlNode): string {
  const parts: string[] = [];
  collectText(node, parts);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

/** 第一個「自己直接寫的文字」符合 pattern 的元素(最內層,不會回整個 body) */
export function findByText(doc: HtmlNode, pattern: RegExp): Element | null {
  const own = (el: Element) =>
    el.children
      .filter(isText)
      .map((t) => t.data)
      .join(" ");
  return findOne((el) => !SKIPPED_TAGS.has(el.name) && pattern.test(own(el)), "children" in doc ? doc.children : [doc]);
}

/** 節點底下所有有 href 的 a:原始 href 和連結文字 */
export function linksOf(node: HtmlNode): { href: string; text: string }[] {
  const anchors = findAll((el) => el.name === "a" && el.attribs.href !== undefined, "children" in node ? node.children : [node]);
  return anchors.map((a) => ({ href: a.attribs.href, text: textOf(a) }));
}

/** 在純文字裡找「標籤:值」或「標籤 值」,回值(到下一個標籤或換行前);找不到回 null */
export function labelValue(text: string, label: RegExp): string | null {
  const match = label.exec(text);
  if (!match) return null;
  const rest = text.slice(match.index + match[0].length).replace(/^[ \t]*[:：]?[ \t]*/, "");
  const end = rest.search(VALUE_END);
  const value = (end === -1 ? rest : rest.slice(0, end)).trim();
  return value === "" ? null : value;
}

// 換行的區塊元素:linesOf 在這些元素前後斷行
const BLOCK_TAGS = new Set([
  "address", "article", "aside", "br", "dd", "div", "dl", "dt", "footer", "h1", "h2", "h3", "h4", "h5", "h6",
  "header", "hr", "li", "main", "nav", "ol", "p", "section", "table", "td", "th", "tr", "ul",
]);

function collectLines(node: AnyNode, out: string[]): void {
  if (isText(node)) {
    out[out.length - 1] += node.data;
    return;
  }
  if (isTag(node) && SKIPPED_TAGS.has(node.name)) return;
  const block = isTag(node) && BLOCK_TAGS.has(node.name);
  if (block) out.push("");
  if ("children" in node) for (const child of node.children) collectLines(child, out);
  if (block) out.push("");
}

/** 節點底下的文字,依區塊元素和 <br> 分行;每行縮空白,空行不留 */
export function linesOf(node: HtmlNode): string[] {
  const out = [""];
  for (const child of "children" in node ? node.children : [node]) collectLines(child, out);
  return out.map((line) => line.replace(/\s+/g, " ").trim()).filter((line) => line !== "");
}

// 市話(區碼 02～08 開頭)和 080x 免付費電話;09 開頭的手機不收(不收個人手機)
const PHONE_PATTERN = /(?<!\d)(?:\(0[2-8]\d?\)[\s-]?\d{3,4}-?\d{4}|0[2-8]\d?-?\d{3,4}-?\d{4}|080\d-?\d{3}-?\d{3})(?!\d)/;
// 國際寫法「+886-4-…」換成國內寫法「04-…」;+886 後面接 9 的是手機,不換(也就不會被找到)
const INTL_PREFIX = /\+886[\s-]?\(?0?([2-8])\)?[\s-]?/g;

/** 第一個市話或 0800 電話;括號區碼寫法換成「02-」 */
export function findPhone(text: string): string | null {
  const match = PHONE_PATTERN.exec(text.replace(INTL_PREFIX, "0$1-"));
  if (!match) return null;
  return match[0].replace(/^\((0\d+)\)[\s-]?/, "$1-");
}

/** 第一個 email */
export function findEmail(text: string): string | null {
  return /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/.exec(text)?.[0] ?? null;
}

/** 第一個台灣地址:縣市開頭、到「號」(後面接樓層也一起取);行政區可以沒寫(「台北市民權西路48號」) */
export function findAddress(text: string): string | null {
  // 地址裡常夾空格(「中華五路 696 號 5 樓」):只拿掉緊鄰數字的空格;中文和中文之間的空格不動,不然「公司地址 台北市」會黏成「址台北市」
  text = text.replace(/([\u4e00-\u9fff])\s+(?=\d)/g, "$1").replace(/(\d)\s+(?=[號樓])/g, "$1");
  const match = /[臺台]?[^\s\d,，、(（)）:：]{1,3}[市縣](?:[^\s,，、(（)）:：]{1,4}?[區鄉鎮市])?[^\s,，、(（)）:：]*?\d+號(?:\d+樓(?:之\d+)?)?/.exec(text);
  return match?.[0] ?? null;
}

/** 寫明「有限公司」的正式公司名;品牌名、店名不算 */
export function findCompanyName(text: string): string | null {
  return /[一-鿿A-Za-z0-9]{2,20}?(?:股份)?有限公司/.exec(text)?.[0] ?? null;
}

/** 早於抓取日這麼多天的「月/日」算明年的(剛過去不久的說明會仍算今年) */
const PAST_DAYS_STILL_THIS_YEAR = 60;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 官網日期沒寫年份時補年份,回 YYYY-MM-DD:預設抓取當年,比抓取日早 60 天以上就算明年 */
export function dateWithoutYear(month: number, day: number, fetchedAt: Date): string {
  const thisYear = fetchedAt.getUTCFullYear();
  const passed = Date.UTC(thisYear, month - 1, day) < fetchedAt.getTime() - PAST_DAYS_STILL_THIS_YEAR * DAY_MS;
  const year = passed ? thisYear + 1 : thisYear;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** 在逐行文字裡找「標籤：」(全形冒號)開頭的那一行,回冒號後面的字;找不到回 null */
export function lineValueOf(lines: string[], label: string): string | null {
  const line = lines.find((l) => l.startsWith(`${label}：`));
  return line ? line.slice(label.length + 1).trim() : null;
}

/** 地址整理:去掉開頭的郵遞區號和所有空白 */
export function compactAddress(line: string): string {
  return line.replace(/^\d+\s+/, "").replace(/\s+/g, "");
}

/** 表格裡標籤格後面、同一列的其他格子,依序(多店型的費用表取某一欄用) */
export function cellsAfter(label: Element): Element[] {
  const cells: Element[] = [];
  for (let node = label.next; node; node = node.next) if (node.type === "tag") cells.push(node);
  return cells;
}
