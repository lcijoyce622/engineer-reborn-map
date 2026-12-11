/** 專線和 email 的連結由畫面組(資料裡只有純文字) */

/** 先切掉 # 和「轉」之後的分機,再只留數字和開頭的 + */
export function telHref(phone: string): string {
  const main = phone.split(/#|轉/)[0];
  const digits = main.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  return `tel:${digits}`;
}

/** email 的格式在資料進來時已由 lib/brands/schema.ts 驗過 */
export function mailtoHref(email: string): string {
  return `mailto:${email}`;
}
