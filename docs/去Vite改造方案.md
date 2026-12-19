# 去除 Vite + 改用参考项目结构（零构建静态站）

参考项目：`D:\repos\mc-skin-wallpapers-creator`

## 1. 结论

**可以完全去掉 Vite，并且不需要引入任何新的构建工具。**

目标形态与参考项目一致：**仓库根本身就是可直接部署的静态站点**，浏览器直读原生 ESM，`npm install` 只在本地起服务器时才需要（甚至可以不要）。

> 佐证：当前 [index.html](file:///d:/repos/Bluearchive-logo/index.html#L8) 第 8 行已经在写 `<script src="/static/js/clarity.js"></script>`，第 131 行有 `/tools/` 链接——说明本项目本来就预期部署成 `static/` 静态站结构，只是 Vite 把它掩盖了。

浏览器底线保持不变：**Chrome 85 / Firefox 79 / Safari 14.1**。

---

## 2. 参考项目的结构特征（实测）

| 特征 | 参考项目做法 |
|---|---|
| 构建 | **完全没有**。`package.json` 只有 `{"scripts":{"dev":"node server.js"}}` |
| 入口 | 根目录 `index.html` + `404.html` + `robots.txt` |
| 静态资源 | 全部在 `static/` 下：`static/css/`、`static/js/`、`static/js/<功能模块>/` |
| JS 组织 | 入口 `static/js/app.js` 只做 import，功能按目录拆分（`core/` `ui/` `render/` `i18n/` `language/` …） |
| CSS | `static/css/style.css` + `static/css/fonts.css`，`<link>` 直接引 |
| i18n | `static/js/i18n/*.json` + `static/js/i18n/i18n.js`，用 `new URL('./x.json', import.meta.url)` + `fetch` 读取 |
| 第三方库 | **走 CDN，不入库**：`cdn.jsdmirror.com/npm/mdui@2.1.4/mdui.global.js` + `mdui.css` |
| 组件调用 | 全局 `mdui.snackbar(...)`、`mdui.setColorScheme('#ff9800')`（global 版挂 `window.mdui`） |
| 服务器 | 根目录 `server.js`（express），负责 HTTPS、静态托管、`?lang=` 服务端改写 |
| 文档 | `docs/*.md` |
| `.gitignore` | **白名单制**：`/*` 全忽略，再 `!` 要跟踪的路径 |

参考项目的 `server.js` 端口是 5173(HTTPS) / 5172(HTTP)。本项目**沿用现有 9611 / 9612**，不改端口。

> ⚠️ 参考项目 `server.js:379` 的 HTTP 跳转写死 `https://localhost:${port}`，**不满足**「按主机名跳转、不可跨主机」的规则。本项目已有 [scripts/http-redirect.mjs](file:///d:/repos/Bluearchive-logo/scripts/http-redirect.mjs#L74-L85) 做对了，**保留现有实现，不要照抄那一行**。

---

## 3. mdui 走 CDN（已实测可用，无需 vendor 入库）

参考项目把 mdui 放在 CDN 而非仓库，本项目照做。已实测 `cdn.jsdmirror.com`（2026-12-09）：

| URL | 状态 | 大小 |
|---|---|---|
| `https://cdn.jsdmirror.com/npm/mdui@2.1.5/mdui.global.js` | **200** | 362,818 B |
| `https://cdn.jsdmirror.com/npm/mdui@2.1.5/mdui.css` | **200** | 22,776 B |
| `https://cdn.jsdmirror.com/npm/mdui@2.1.5/locales/zh-cn.js` | **200** | 428 B |

语言包跨域加载也已实测通过：

```
content-type: application/javascript; charset=utf-8
access-control-allow-origin: *
```

因此 `mdui.loadLocale(fn)` 的 `fn` 里可以直接 `import('https://cdn.jsdmirror.com/npm/mdui@2.1.5/locales/zh-cn.js')`。

**好处**：`package.json` 里连 `mdui` 依赖都可以删掉，仓库彻底无 `node_modules` 需求。
**代价**：离线环境跑不起来（参考项目同样如此）。若需要离线兜底，可把 `mdui.global.js` / `mdui.css` 存一份到 `static/vendor/`，本方案默认走 CDN。

### 3.1 global 版 API 已核对

`node_modules/mdui/mdui.global.js` 是 UMD 单文件，**0 个 import**，把 API 挂到 `window.mdui`。实测包含本项目需要的全部方法：

`loadLocale`、`setLocale`、`getLocale`、`setColorScheme`、`snackbar`

且 73 个自定义元素全部自动注册，**`src/main.ts` 里 13 行按需组件 import 可以整段删除**。

### 3.2 浏览器兼容性核对（对 mdui 产物全文扫描）

| 语法 / API | 次数 | 最低支持 | 达标 |
|---|---|---|---|
| `??=` | 19 | Chrome 85 / FF 79 / Safari 14 | ✅ 正好踩线 |
| `\|\|=` / `&&=` | 各 1 | 同上 | ✅ |
| `String.replaceAll` | 1 | Chrome 85 / FF 77 / Safari 13.1 | ✅ |
| `globalThis` | 8 | Chrome 71 / Safari 12.1 | ✅ |
| `Object.fromEntries` | 3 | Chrome 73 / Safari 12.1 | ✅ |
| `ResizeObserver` | 1 | Chrome 64 / Safari 13.1 | ✅ |
| 私有字段 / `static {}` / `.at()` / `Object.hasOwn` / `toSorted` / `findLast` / `WeakRef` / `Promise.any` | 0 | — | ✅ 未使用 |
| 顶层 `await` | 0（114 处 `await` 全在函数体内） | — | ✅ |

结论：**无需转译即可在目标浏览器下限运行**。

### 3.3 传输体积

| | 原始 | gzip |
|---|---|---|
| 当前 Vite 产物 `dist/assets/ba-logo-index-*.js` | 252,544 B | — |
| CDN `mdui.global.js` | 362,818 B | ~84 KB |

零构建会多约 110 KB 原始体积（mdui 全量 vs 按需打包），gzip 后约 84 KB。**本地服务器与线上 Nginx 都应开 gzip / brotli**。

---

## 4. 目标目录结构

```
index.html                     # 入口（结构不变，只改资源路径）
404.html                       # 新增，可选（参考项目有）
robots.txt                     # 新增，可选
server.js                      # 新增：本地 HTTPS 静态服务器（参考项目同名同位置）
package.json                   # 只剩 {"scripts":{"dev":"node server.js"}}
scripts/
  http-redirect.mjs            # 已有：HTTP → HTTPS 按主机名跳转（保留）
docs/
  去Vite改造方案.md             # 本文档
static/
  css/
    style.css                  # 由 src/style.css 移入
    fonts.css                  # 由 src/style.css 里的 @font-face 拆出（参考项目做法）
  js/
    app.js                     # 入口（原 src/main.ts）：只做 import 与启动
    canvas.js                  # 原 src/canvas.ts
    settings.js                # 原 src/settings.ts
    icon-font.js               # 原 src/utils/icon-font.ts（参考项目同样放 static/js/ 顶层）
    core/
      dom.js                   # 抽公共 $ / notify / snackbar 封装
      debounce.js              # 替换 lodash-es/debounce
      util.js
    i18n/
      i18n.js                  # 原 src/i18n.ts
      simplified.js            # 原 src/i18n/simplified.ts
      de.json  en_us.json  id.json  ja.json  ko.json
      lzh.json ru.json  yue.json  zh_hans.json  zh_hant.json  zh_meme.json
    render/
      loadFont.js              # 原 src/utils/loadFont.ts
      loadImages.js            # 原 src/utils/loadImages.ts
    language/
      language.js              # 语言下拉菜单与初始化（从 i18n.ts 拆出，参考项目做法）
    assets/
      image/
        halo.png
        cross.png
```

### 4.1 与参考项目的对应关系

| 参考项目 | 本项目 |
|---|---|
| `static/js/app.js` | `static/js/app.js` |
| `static/js/core/dom.js` | `static/js/core/dom.js` |
| `static/js/i18n/i18n.js` + `*.json` | 同路径 |
| `static/js/language/language.js` | 同路径 |
| `static/js/render/nameplate.js` | `static/js/render/loadFont.js` |
| `static/css/style.css` + `fonts.css` | 同路径 |
| `static/js/icon-font.js` | 同路径 |
| `server.js` | 同名同位置 |
| `docs/*.md` | `docs/去Vite改造方案.md` |
| CDN `mdui.global.js` | 同做法（升到 2.1.5） |
| `templates/` `updatelogs/` `feedback/` `wallpaper/` `artist/` | 本项目无对应功能，不建空目录 |

---

## 5. Vite 依赖点清单（7 处，全部有原生替代）

| # | 位置 | 当前写法 | 零构建替代 |
|---|---|---|---|
| 1 | `src/i18n.ts:77` | `import.meta.glob('./locales/*.json')` | `fetch(new URL(`./${code}.json`, import.meta.url))` |
| 2 | `src/main.ts:1` | `import 'mdui/mdui.css'` | `<link href="https://cdn.jsdmirror.com/npm/mdui@2.1.5/mdui.css">` |
| 3 | `src/main.ts:18` | `import './style.css'` | `<link href="./static/css/style.css">` + `fonts.css` |
| 4 | `src/main.ts:2-17` | `import 'mdui/components/*.js'` + `functions/*.js` | `<script src=".../mdui.global.js">` + 全局 `mdui.*` |
| 5 | `src/main.ts:28` | `` import(`mdui/locales/${locale}.js`) `` | 静态映射表 + CDN URL 的 `import()` |
| 6 | `src/utils/loadImages.ts:1-2` | `import halo from '*.png'` | `new URL('../assets/image/halo.png', import.meta.url).href` |
| 7 | `src/canvas.ts:1` | `import debounce from 'lodash-es/debounce'` | `static/js/core/debounce.js`（~12 行） |

另需清理：

- `src/vite-env.d.ts` 删除（`Window.halo` / `Window.cross` 改用 JSDoc 声明）
- `vite.config.ts` 删除
- `tsconfig.json` 删除或改为 `allowJs + checkJs + noEmit`
- `package.json`：删除 `vite`、`@types/lodash-es`、`lodash-es`、`mdui`、`typescript`
- `dist/`、`public/`、`src/`、`script/`（字体切片脚本，与运行时无关，可挪 `scripts/` 或删）

---

## 6. 各文件改造细则

### 6.1 `index.html`

```html
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="输入左右两段文字，生成蔚蓝档案风格的标题图片。" />
  <script src="/static/js/clarity.js"></script>
  <link rel="icon" href="/favicon.ico" type="image/x-icon" />
  <title>蔚蓝档案标题生成器</title>

  <link rel="preconnect" href="https://cdn.jsdmirror.com" />
  <link rel="preconnect" href="https://gstatic.aby.pub" crossorigin />

  <!-- mdui：CSS 先行，global 脚本同步加载 -->
  <link rel="stylesheet" href="https://cdn.jsdmirror.com/npm/mdui@2.1.5/mdui.css" />
  <script src="https://cdn.jsdmirror.com/npm/mdui@2.1.5/mdui.global.js"></script>

  <link rel="stylesheet" href="./static/css/fonts.css" />
  <link rel="stylesheet" href="./static/css/style.css" />

  <!-- 图标字体：先以 print 加载，避免阻塞首屏；icon-font.js 负责失败重试 -->
  <link rel="stylesheet"
    href="https://gstatic.aby.pub/css2?family=Material+Icons&family=Material+Symbols+Outlined:FILL@0..1&display=swap"
    media="print" onload="this.media='all'" data-icon-font />
</head>
<body>
  <!-- 页面结构完全不变 -->
  <script type="module" src="./static/js/app.js"></script>
</body>
```

要点：

- 页面里所有绝对路径（`/static/js/clarity.js`、`/favicon.ico`、`/tools/`）**保持不动**，它们是站点根部署的既有约定。
- `./static/...` 用相对路径，便于部署到子目录（如参考项目的 `/tools/wallpaper/`）。
- **注意**：`mdui.global.js` 是普通同步脚本，必须在 `<script type="module">` 之前执行完——放在 `<head>` 里即可（module 默认 defer，天然晚于同步脚本）。

### 6.2 `static/js/app.js`（原 `src/main.ts`）

```js
// 标题生成器入口：只负责引用各功能模块，具体实现按功能分目录存放。
// 目录约定：
//   core/     DOM、通用工具、debounce
//   i18n/     词典与翻译绑定
//   language/ 语言下拉菜单与初始化
//   render/   画布绘制、字体与图片加载

import './core/dom.js';
import './core/debounce.js';
import './language/language.js';
import './render/loadFont.js';
import './render/loadImages.js';
import { initIconFont } from './icon-font.js';
import { initI18n, MDUI_LOCALES } from './i18n/i18n.js';
import LogoCanvas from './canvas.js';
import './canvas.js'; // 若 canvas.js 有副作用注册

// 与同域其它工具统一主题色：主色 #ff9800
mdui.setColorScheme('#ff9800');

// mdui 组件自身的语言包（确认/取消、输入框校验提示等）跟随界面语言切换。
// en-us 是 mdui 的源语言，没有语言包文件：必须返回空对象，否则会 404。
const MDUI_CDN = 'https://cdn.jsdmirror.com/npm/mdui@2.1.5/locales';
const mduiLocaleLoaders = {
  'zh-cn': () => import(`${MDUI_CDN}/zh-cn.js`),
  'zh-tw': () => import(`${MDUI_CDN}/zh-tw.js`),
  'zh-hk': () => import(`${MDUI_CDN}/zh-hk.js`),
  'ja-jp': () => import(`${MDUI_CDN}/ja-jp.js`),
  'ko-kr': () => import(`${MDUI_CDN}/ko-kr.js`),
  'ru-ru': () => import(`${MDUI_CDN}/ru-ru.js`),
  'id-id': () => import(`${MDUI_CDN}/id-id.js`),
  'de-de': () => import(`${MDUI_CDN}/de-de.js`),
};
mdui.loadLocale((locale) => (
  mduiLocaleLoaders[locale] ? mduiLocaleLoaders[locale]() : Promise.resolve({})
));

initIconFont();

// mdui-collapse-item 的 active 只在 JS 属性上，不反射到 attribute；
// 用 open/close 事件把展开态同步到 attribute，供样式里的箭头旋转使用。
document.querySelectorAll('mdui-collapse-item').forEach((item) => {
  item.addEventListener('open', () => item.setAttribute('active', ''));
  item.addEventListener('close', () => item.removeAttribute('active'));
});

void (async function () {
  await initI18n({
    setMduiLocale: (code) => { void mdui.setLocale(MDUI_LOCALES[code]); },
  });
  await loadImages();
  const logo = new LogoCanvas();
  await logo.draw();
})();
```

### 6.3 `static/js/i18n/i18n.js`（原 `src/i18n.ts`）

替换 `import.meta.glob`（与参考项目 `loadDictionaryFile` 同一写法）：

```js
const sourceLanguage = (code) => derivedLanguages[code] ?? code;

async function loadDictionaryFile(url, code) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Missing dictionary: ${code}`);
  const raw = await response.json();
  return derivedLanguages[code] ? convertDictionary(raw) : raw;
}

const loadDictionary = async (code) => {
  const cached = dictionaries.get(code);
  if (cached) return cached;
  const source = sourceLanguage(code);
  const data = await loadDictionaryFile(new URL(`./${source}.json`, import.meta.url), code);
  dictionaries.set(code, data);
  return data;
};
```

**关键**：用 `new URL('./x.json', import.meta.url)` 而不是裸字符串 `fetch('./src/locales/x.json')`——前者以**模块 URL** 为基准，无论页面部署在根目录还是 `/tools/xxx/` 子目录都正确；后者以**页面 URL** 为基准，部署到子目录会 404。

其余（`LANGUAGE_CODES`、`LANGUAGE_LABELS`、`LANGUAGE_LOCALES`、`MDUI_LOCALES`、派生语言 `lzh_hans`、`t()` 回退链、Cookie / localStorage / storage 事件 / `?lang=` 优先级链、`data-i18n*` 绑定、`applyTranslations`）**逻辑一字不动**，只把 `.ts` 类型标注改成 JSDoc。

### 6.4 `static/js/language/language.js`

把参考项目的分层搬过来：`i18n.js` 只管词典与翻译，`language.js` 管「下拉菜单创建 + 初始化 + 菜单选中态同步」。

原 `i18n.ts` 里的 `createLanguageDropdown` / `syncLanguageSelector` / `initI18n` 移到本文件，`i18n.js` 只导出 `t` / `getLanguage` / `onLanguageChange` / `changeLang` / `MDUI_LOCALES`。

### 6.5 `static/js/render/loadImages.js`

```js
const loadImg = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.src = src;
  img.onload = () => resolve(img);
  img.onerror = reject;
});

const haloUrl = new URL('../assets/image/halo.png', import.meta.url).href;
const crossUrl = new URL('../assets/image/cross.png', import.meta.url).href;

export default async () => {
  await Promise.all([
    loadImg(haloUrl).then((img) => (window.halo = img)),
    loadImg(crossUrl).then((img) => (window.cross = img)),
  ]);
};
```

### 6.6 `static/js/core/debounce.js`

替换 `lodash-es/debounce`（项目仅此一处用到）：

```js
export default function debounce(fn, wait) {
  let timer;
  return function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}
```

### 6.7 `static/js/core/dom.js`

参考项目用 `core/dom.js` 收口 DOM 与 snackbar，本项目照做（顺带解决「`mdui` 是全局变量、IDE 不认」的问题）：

```js
import { t } from '../i18n/i18n.js';

// Element.replaceChildren 要 Chromium 86+/Firefox 78+/Safari 14+，
// 旧内核用等价实现补上（参考项目 core/dom.js 同样做了这个 polyfill）。
if (typeof Element.prototype.replaceChildren !== 'function') {
  Element.prototype.replaceChildren = function replaceChildrenFallback(...nodes) {
    while (this.firstChild) this.removeChild(this.firstChild);
    this.append(...nodes);
  };
}

export const $ = (id) => document.getElementById(id);
export const $$ = (selector, root = document) => root.querySelectorAll(selector);

// 与操作结果相关的提示统一走 MDUI 消息条；不可用时回退到 console。
export function notify(key, fallback) {
  const message = t(key, fallback);
  return mdui.snackbar?.({ message, closeable: true }) ?? console.warn(message);
}
```

`canvas.js` 里的 `snackbar({ message: t('copySuccess', ...) })` 改成 `notify('copySuccess', '图片已成功复制')`。

### 6.8 `static/css/style.css` + `static/css/fonts.css`

参考项目把 `@font-face` 单独放 `fonts.css`。本项目照做：

- `fonts.css`：`style.css` 第 6~45 行的 8 个 `@font-face`（`FusionPixel*` / `FusionFallback*` / `SourceHanSansK-Bold`），全部是 CDN 绝对地址，零构建无影响。
- `style.css`：其余全部样式，**内容不改**，只改路径引用。

`src/utils/loadFont.ts`、`src/utils/icon-font.ts`、`src/settings.ts`、`src/i18n/simplified.ts` 无 Vite 依赖，**只做移动与 `.ts` → `.js` 改名**。

> `public/fonts/RoGSans/font.css` 当前未被任何代码引用（字体全部走 `cdn.jsdmirror.com`），零构建后依然不需要，`public/` 整个目录可删。

---

## 7. 服务器改造

### 7.1 新增 `server.js`（根目录，与参考项目同名）

用 Node 内置 `node:http` / `node:https`，**不加 express 依赖**（参考项目用了 express，本项目体量小，内置模块足够）：

```js
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const HTTPS_PORT = 9611;
const certPath = 'D:/mkcert/localhost.pem';
const keyPath = 'D:/mkcert/localhost-key.pem';

const MIME = { /* .html .js .css .json .png .jpg .svg .ico .woff2 .ttf .otf */ };
const GZIP = new Set(['.html', '.js', '.css', '.json', '.svg']);
```

要求：

1. 证书存在 → `https.createServer`；证书缺失 → 退回 `http`（与原 `vite.config.ts` 的 `hasCert` 行为一致）。
2. 监听 `0.0.0.0`（原 `host: true`）。
3. 根目录 = **仓库根**（不再是 `dist`）。
4. 对 `.js` 必须返回 `text/javascript`，否则模块加载被浏览器按 MIME 拒绝。
5. 对 `GZIP` 里的类型做 gzip（弥补 mdui 未压缩体积，见 3.3）。
6. `Cache-Control: no-cache` + `ETag` / `Last-Modified`（零构建没有文件哈希，不能靠文件名击穿缓存）。

### 7.2 `scripts/http-redirect.mjs`

把 `DIST` 常量从 `../dist` 改为仓库根，端口保持 **9612 → 9611**。

现有的「按主机名跳转 / 探测 HTTPS 不可用则留在 HTTP 直接提供静态文件」逻辑**完全保留**，不要照抄参考项目 `server.js:379` 的写死 localhost 写法。

### 7.3 `package.json`

```json
{
  "name": "bluearchive-logo",
  "private": true,
  "type": "module",
  "author": "nulla",
  "scripts": {
    "dev": "node server.js",
    "preview:http": "node scripts/http-redirect.mjs 9612 9611"
  }
}
```

`dependencies` 与 `devDependencies` **全部删除**。`pnpm-lock.yaml`、`package-lock.json` 一并删除。

### 7.4 `.gitignore` 改白名单制（参考项目做法）

```
# 白名单：只跟踪站点实际运行所需的文件与目录，其余一律忽略
/*
!/.gitignore
!/index.html
!/404.html
!/robots.txt
!/server.js
!/package.json
!/scripts/
!/docs/
!/static/
```

---

## 8. TypeScript 处理

零构建后浏览器不认 `.ts`，`src/**/*.ts` 全部改写为 **原生 JS（ES2020）+ JSDoc**：

- 删除 `tsconfig.json`（或保留 `allowJs + checkJs + noEmit` 供编辑器提示，`typescript` 不进依赖）。
- 类型敏感处保留 JSDoc：`settings` 对象、`LogoCanvas` 字段、`TextField = HTMLElement & { value: string }`（用 `@typedef`）、`LanguageCode` 联合类型（`/** @type {const} */` + `@typedef`）。
- `Window.halo` / `Window.cross` 用 JSDoc 声明：

```js
/** @type {HTMLImageElement} */
window.halo;
/** @type {HTMLImageElement} */
window.cross;
```

---

## 9. 已知取舍

| 取舍 | 影响 | 缓解 |
|---|---|---|
| mdui 走 CDN | 离线环境跑不起来 | 需要离线时把 `mdui.global.js` / `mdui.css` 存到 `static/vendor/` |
| mdui 全量加载 | 未压缩多 ~110 KB（gzip 后 84 KB） | 服务器与 Nginx 开 gzip / brotli + 长缓存 |
| 无文件哈希 | 无法靠文件名击穿缓存 | `Cache-Control: no-cache` + ETag |
| 无 tree-shaking | 73 个组件全注册（当前只用 13 个） | 仅影响体积，不影响功能 |
| 源码即产物 | 部署不能只传 `dist` | 部署改为上传 `index.html` + `static/`（与参考项目一致） |
| `mdui/locales` 无 `en-us.js` | 切英文时 404 | 映射表显式 `Promise.resolve({})`（见 6.2） |
| 不再需要 `npm install` | 也就没有依赖锁定 | CDN 版本号写死在 `index.html` / `app.js` 里，升级需手改 |
| IE 11 | 本来就不支持（mdui 2.x 需 Web Components + ESM） | 无需处理 |

---

## 10. 验收清单

- [ ] `npm ls vite` 无结果；删除 `node_modules` 后页面仍正常
- [ ] Chrome 85 / Firefox 79 / Safari 14.1：页面渲染、画布出图、保存、复制均正常
- [ ] 12 种语言全部可切换，mdui 内置文案（确定/取消）同步跟随；**切到 English (US) 时控制台无 404**
- [ ] `?lang=ja`、Cookie、跨标签页 storage 同步、地址栏写回 `?lang=` 行为与改造前一致
- [ ] 透明背景、光环偏移、保存裁剪、复制到剪贴板（需 HTTPS 安全上下文）行为不变
- [ ] 图标字体失败重试（`icon-font.js`）仍生效
- [ ] `http://localhost:9612` 按主机名跳到 `https://localhost:9611`；关闭 HTTPS 后保留在 HTTP；用 IP 访问时主机名保持一致（不出现 `192.168.x.x` → `localhost`）
- [ ] `.js` 返回 `text/javascript`；gzip 生效（`Content-Encoding: gzip`）
- [ ] 部署到子目录（如 `/tools/ba-logo/`）时，`fetch` 词典与图片均无 404（验证 `import.meta.url` 用法）
- [ ] 浏览器控制台无 `import.meta` / 裸模块说明符相关报错

---

## 11. 实施步骤

1. 建立 `static/{css,js,assets}` 目录树，把 `src/` 内容按第 4 节映射移入
2. 改 `index.html`（mdui CDN CSS/JS、两个 `<link>`、`app.js` 路径）
3. 逐文件改写：`i18n.js` → `language.js` / `i18n.js` 拆分 → `canvas.js` → `loadImages.js` → `core/dom.js` + `debounce.js`
4. 拆 `fonts.css`，移动 `style.css`
5. 新增 `server.js`，调整 `scripts/http-redirect.mjs` 根目录与 gzip
6. 改 `package.json`（清空依赖）、`.gitignore`（白名单制），删除 `vite.config.ts`、`tsconfig.json`、`dist/`、`public/`、`pnpm-lock.yaml`、`package-lock.json`
7. 跑第 10 节验收清单
