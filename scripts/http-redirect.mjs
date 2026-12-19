// 本地测试用的 HTTP 入口：把 http 请求按「同一主机名」跳转到 https，
// 并在 https 不可用时退回到直接提供仓库根目录的静态文件（不跳转）。
// 用法：node scripts/http-redirect.mjs [http端口=9612] [https端口=9611]
import { createServer as createHttpServer } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = resolve(fileURLToPath(new URL('..', import.meta.url)));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

export const serveStatic = (req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let file = normalize(join(DIST, urlPath));
  if (file !== DIST && !file.startsWith(DIST + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not Found');
    return;
  }
  res.writeHead(200, {
    'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'cache-control': 'no-cache',
  });
  createReadStream(file).pipe(res);
};

export function startHttpRedirect({ httpPort = 9612, httpsPort = 9611, serve = serveStatic } = {}) {
  // 探测目标 https 服务是否可用（不可用则保留在 http，不跳转）
  const probeHttps = (host) =>
    new Promise((done) => {
      const req = httpsRequest(
        { host, port: httpsPort, path: '/', method: 'HEAD', rejectUnauthorized: false, timeout: 1500 },
        (res) => {
          res.resume();
          done(res.statusCode !== undefined && res.statusCode < 500);
        }
      );
      req.on('error', () => done(false));
      req.on('timeout', () => {
        req.destroy();
        done(false);
      });
      req.end();
    });

  const probeCache = new Map();
  const isHttpsAvailable = (host) => {
    const cached = probeCache.get(host);
    if (cached && Date.now() - cached.at < 2000) return cached.promise;
    const promise = probeHttps(host);
    probeCache.set(host, { at: Date.now(), promise });
    return promise;
  };

  return createHttpServer((req, res) => {
    // 只取 Host 里的主机名，丢弃端口：跳转前后主机名保持一致，不允许跨主机跳转
    const host = (req.headers.host ?? 'localhost').replace(/:\d+$/, '');
    void isHttpsAvailable(host).then((available) => {
      if (available) {
        // 302 临时跳转：https 关闭后浏览器不会把 https 缓存成永久跳转
        res.writeHead(302, { location: `https://${host}:${httpsPort}${req.url ?? '/'}` }).end();
        return;
      }
      serve(req, res);
    });
  }).listen(httpPort, '0.0.0.0', () => {
    console.log(`http://localhost:${httpPort} -> https://localhost:${httpsPort}（https 不可用时保留在 http）`);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startHttpRedirect({ httpPort: Number(process.argv[2] ?? 9612), httpsPort: Number(process.argv[3] ?? 9611) });
}
