// 本地测试用的 HTTPS 静态服务器：直接托管仓库根目录（零构建，源码即产物）。
// 只用 Node 内置模块，不需要 npm install。
// 用法：node server.js [端口=9611] [http端口=9612]（HTTP 按主机名跳 HTTPS）
import { createServer as createHttpsServer } from 'node:https';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createGzip } from 'node:zlib';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startHttpRedirect } from './scripts/http-redirect.mjs';

const PORT = Number(process.argv[2] ?? 9611);
const HTTP_PORT = Number(process.argv[3] ?? PORT + 1);
const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const CERT_PATH = 'D:/mkcert/localhost.pem';
const KEY_PATH = 'D:/mkcert/localhost-key.pem';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

// 零构建没有文件哈希，压缩能明显减小 mdui 等未压缩产物的传输体积
const GZIP = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.md']);

const hasCert = existsSync(CERT_PATH) && existsSync(KEY_PATH);

const serveStatic = (req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }
  let file = normalize(join(ROOT, urlPath));
  // 不允许越出根目录
  if (file !== ROOT && !file.startsWith(ROOT + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not Found');
    return;
  }
  const stat = statSync(file);
  const type = MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';
  const headers = {
    'content-type': type,
    // 没有文件哈希做缓存击穿，交给 ETag / Last-Modified 协商
    'cache-control': 'no-cache',
    etag: `W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}"`,
    'last-modified': stat.mtime.toUTCString(),
    vary: 'Accept-Encoding',
  };
  if (req.headers['if-none-match'] === headers.etag) {
    res.writeHead(304, headers).end();
    return;
  }
  const gzip = GZIP.has(extname(file).toLowerCase()) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  if (gzip) headers['content-encoding'] = 'gzip';
  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const stream = createReadStream(file);
  if (gzip) {
    stream.pipe(createGzip()).pipe(res);
  } else {
    stream.pipe(res);
  }
};

if (hasCert) {
  createHttpsServer({ cert: readFileSync(CERT_PATH), key: readFileSync(KEY_PATH) }, serveStatic).listen(PORT, '0.0.0.0', () => {
    console.log(`https://localhost:${PORT}（根目录：${ROOT}）`);
  });
} else {
  console.warn('未找到 mkcert 证书，已退回 http：', CERT_PATH);
}
// HTTP 按请求主机名跳 HTTPS；HTTPS 不可用时直接提供页面（不跳转）
startHttpRedirect({ httpPort: HTTP_PORT, httpsPort: PORT });
