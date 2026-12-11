import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { createGzip } from "node:zlib";

const DEFAULT_PORT = 3100;
const root = path.resolve("out");
const port = Number(process.argv[2]) || DEFAULT_PORT;

// 文字檔跟正式站(Cloudflare)一樣壓縮回傳,本機量到的下載量才接近實際情況
const COMPRESSIBLE = new Set([".html", ".js", ".css", ".json", ".txt", ".svg"]);

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const FALLBACK_CONTENT_TYPE = "application/octet-stream";

function send(res, status, contentType, body) {
  res.writeHead(status, { "Content-Type": contentType });
  res.end(body);
}

function isFile(filePath) {
  return existsSync(filePath) && statSync(filePath).isFile();
}

function sendNotFound(res) {
  const notFoundPath = path.join(root, "404.html");
  if (!isFile(notFoundPath)) {
    send(res, 404, CONTENT_TYPES[".txt"], "Not Found");
    return;
  }
  res.writeHead(404, { "Content-Type": CONTENT_TYPES[".html"] });
  createReadStream(notFoundPath).pipe(res);
}

function resolveFile(pathname) {
  // 解析後必須落在 out/ 之內,擋 ".." 和 out2 這類同層資料夾
  let filePath = path.resolve(root, "." + pathname);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) return null;
  if (pathname.endsWith("/") || (existsSync(filePath) && statSync(filePath).isDirectory())) {
    filePath = path.join(filePath, "index.html");
  }
  return isFile(filePath) ? filePath : null;
}

const server = createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  } catch (error) {
    if (!(error instanceof URIError)) throw error;
    send(res, 400, CONTENT_TYPES[".txt"], "Bad Request");
    return;
  }

  const filePath = resolveFile(pathname);
  if (!filePath) {
    sendNotFound(res);
    return;
  }
  const extension = path.extname(filePath);
  const contentType = CONTENT_TYPES[extension] ?? FALLBACK_CONTENT_TYPE;
  if (COMPRESSIBLE.has(extension) && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "")) {
    res.writeHead(200, { "Content-Type": contentType, "Content-Encoding": "gzip", Vary: "Accept-Encoding" });
    createReadStream(filePath).pipe(createGzip()).pipe(res);
    return;
  }
  res.writeHead(200, { "Content-Type": contentType });
  createReadStream(filePath).pipe(res);
});

server.listen(port, () => {
  console.log(`serving out/ on http://localhost:${port}`);
});
