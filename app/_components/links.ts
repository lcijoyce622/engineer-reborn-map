/** 站內網址和外部連結:頁面和外框都從這裡拿,不手拼網址(docs/architecture.md「新東西放哪」) */

/** 站內頁面;結尾斜線跟 next.config.ts 的 trailingSlash 一致 */
export const ROUTES = { map: "/", list: "/list/", about: "/about/" } as const;

export const EXTERNAL_LINKS = {
  osmCopyright: "https://www.openstreetmap.org/copyright",
  sourceCode: "https://github.com/lcijoyce622/engineer-reborn-map",
  govCompanyData: "https://data.gov.tw/dataset/22197",
} as const;

/** 文字連結的樣式(連結色加底線);外連一律另加 target="_blank" rel="noopener noreferrer" */
export const TEXT_LINK_CLASS = "text-link underline underline-offset-4";
