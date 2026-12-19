// 生成 /tools/balogo/ 部署产物：dist 内容复制到 deploy/tools/balogo/，
// 根绝对路径（/assets、/favicon.ico）改写为 /tools/balogo/ 前缀；
// 同时把 static/js/i18n/*.json（服务端 lua 词典）放进产物 static/js/i18n/。
import { readFileSync, writeFileSync, mkdirSync, cpSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';

const SRC = 'D:/repos/Bluearchive-logo';
const OUT = 'D:/repos/Bluearchive-logo/deploy/tools/balogo';
const PREFIX = '/tools/balogo';

mkdirSync(OUT, { recursive: true });

// 复制 dist
cpSync(join(SRC, 'dist'), OUT, { recursive: true });

// 改写 index.html 与 bundle 里的根绝对路径
const rewrite = (text) => text
  .replaceAll('"/assets/', `"${PREFIX}/assets/`)
  .replaceAll("'/assets/", `'${PREFIX}/assets/`)
  .replaceAll('href="/assets/', `href="${PREFIX}/assets/`)
  .replaceAll('src="/assets/', `src="${PREFIX}/assets/`);

const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(html|js|css)$/.test(name)) {
      writeFileSync(p, rewrite(readFileSync(p, 'utf8')), 'utf8');
    }
  }
};
walk(OUT);

// favicon.ico 站点根有，保留 /favicon.ico 不改写

// 服务端 lua 词典
mkdirSync(join(OUT, 'static/js/i18n'), { recursive: true });
for (const f of readdirSync(join(SRC, 'static/js/i18n')).filter(f => f.endsWith('.json'))) {
  cpSync(join(SRC, 'static/js/i18n', f), join(OUT, 'static/js/i18n', f));
}

// 残留检查
const check = (dir, acc = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) check(p, acc);
    else if (/\.(html|js|css)$/.test(name) && readFileSync(p, 'utf8').match(/"(\/(?:assets))/)) acc.push(p);
  }
  return acc;
};
console.log('bad:', check(OUT));
