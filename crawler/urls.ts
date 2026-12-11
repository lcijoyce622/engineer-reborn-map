/** 網域與連結檢查:轉址、連結只收官網同網域或允許的網域,而且只收 https(docs/tech-v1.md「安全」)。 */
import { ALLOWED_LINK_HOSTS } from "./config";
import type { AdapterOutput } from "./types";

/** 主機名轉小寫並去掉開頭 www. */
function hostKey(host: string): string {
  return host.toLowerCase().replace(/^www\./, "");
}

/** a 是不是跟 b 同網域,或是 b 的子網域(a 是官網的子網域) */
export function isSameSite(a: string, b: string): boolean {
  const hostA = hostKey(a);
  const hostB = hostKey(b);
  return hostA === hostB || hostA.endsWith(`.${hostB}`);
}

export type KeptLink = { kept: string | null; dropped: string | null };

/** 檢查一個連結:補全相對網址,只收 https 且主機同網域或在允許清單;丟掉的記原始 href */
export function keepLink(href: string | null, pageUrl: string): KeptLink {
  if (href === null) return { kept: null, dropped: null };
  let url: URL;
  try {
    url = new URL(href, pageUrl);
  } catch {
    return { kept: null, dropped: href };
  }
  if (url.protocol !== "https:") return { kept: null, dropped: href };
  // 網址裡有個人手機號碼(例如 LINE 帳號就是手機)不收:不收個人手機
  if (/09\d{2}-?\d{3}-?\d{3}/.test(decodeURIComponent(url.href))) return { kept: null, dropped: href };
  const allowed =
    isSameSite(url.hostname, new URL(pageUrl).hostname) ||
    ALLOWED_LINK_HOSTS.some((host) => isSameSite(url.hostname, host));
  return allowed ? { kept: url.href, dropped: null } : { kept: null, dropped: href };
}

/** 檢查解析結果裡所有連結欄位(表單、LINE、說明會網址);不合格的改 null,並收進被丟掉的連結 */
export function filterLinks(output: AdapterOutput, pageUrl: string): { output: AdapterOutput; droppedLinks: string[] } {
  const droppedLinks: string[] = [];
  const check = (href: string | null): string | null => {
    const { kept, dropped } = keepLink(href, pageUrl);
    if (dropped !== null) droppedLinks.push(dropped);
    return kept;
  };
  const filtered: AdapterOutput = {
    ...output,
    contacts: { ...output.contacts, formUrl: check(output.contacts.formUrl), line: check(output.contacts.line) },
    briefings: output.briefings.map((briefing) => ({ ...briefing, url: check(briefing.url) })),
  };
  return { output: filtered, droppedLinks };
}
