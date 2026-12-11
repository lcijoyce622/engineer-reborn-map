/** 把文案裡的 {名稱} 換成值;值裡找不到的名稱原樣留著(主題文案只能是純字串,所以由畫面填值) */
export function fillCopy(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (Object.hasOwn(values, key) ? String(values[key]) : whole));
}
