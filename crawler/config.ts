/** 爬蟲的間隔、上限和外部服務網址(docs/tech-v1.md「常數與設定」);程式裡不直接寫這些數字。 */

/** 同一個網站兩次請求至少間隔(毫秒);robots.txt 的 Crawl-delay 更長就照它 */
export const FETCH_DELAY_MS = 10_000;
/** 兩次 Nominatim 查詢間隔(毫秒);官方規定每秒最多 1 次 */
export const GEOCODE_DELAY_MS = 1_100;
/** 兩次政府公司資料查詢間隔(毫秒) */
export const COMPANY_LOOKUP_DELAY_MS = 1_500;
/** 單頁回應上限(位元組):2 MB */
export const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
/** 單次請求逾時(毫秒) */
export const FETCH_TIMEOUT_MS = 30_000;
/** 最多跟幾次轉址 */
export const MAX_REDIRECTS = 5;

/** 跟 robots.txt 的 User-agent 比對用的名稱 */
export const CRAWLER_NAME = "engineer-reborn-map-crawler";
/** 每個請求帶的 User-Agent:寫明網站名稱和專案網址 */
export const USER_AGENT = `${CRAWLER_NAME}/1.0 (+https://github.com/lcijoyce622/engineer-reborn-map)`;

/** 官網以外允許的連結網域(含子網域);v1 只有 LINE 官方網域 */
export const ALLOWED_LINK_HOSTS = ["line.me", "lin.ee"] as const;

/** 正式資料檔、座標快取的位置(相對專案根目錄) */
export const BRANDS_FILE_PATH = "data/brands.json";
export const GEOCODE_CACHE_PATH = "data/geocode-cache.json";

/** 政府公司登記基本資料 API(用統編查;參數 $format=json&$filter=Business_Accounting_NO eq <統編>&$skip=0&$top=1) */
export const GCIS_COMPANY_API = "https://data.gcis.nat.gov.tw/od/data/api/5F64D864-61CB-4D0D-8AD9-492047CC1EA6";
/** Nominatim 地址查詢(參數 format=jsonv2&countrycodes=tw&limit=1) */
export const NOMINATIM_SEARCH = "https://nominatim.openstreetmap.org/search";

/** 官網來的費用,來源名稱固定寫這個(畫面顯示「來源:官網」) */
export const OFFICIAL_FEE_SOURCE_NAME = "官網";
