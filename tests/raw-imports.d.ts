/** 讓 TypeScript 認得測試用 `?raw` 讀進來的 HTML 片段和 Markdown 文件。 */
declare module "*.html?raw" {
  const content: string;
  export default content;
}

declare module "*.md?raw" {
  const content: string;
  export default content;
}
