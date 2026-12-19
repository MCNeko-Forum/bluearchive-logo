# Bluearchive-logo → MDUI 改造调研

> 目标：把当前 Tailwind + daisyUI 的界面换成 MDUI 2，整体布局 / 颜色 / 字体 / 图标 / 多语言向 7 个参考项目对齐。
> 本文只做调研与风险评估，不含代码改动。所有 MDUI 组件信息来自本地 mdui MCP 索引（`list_components` / `get_component_metadata` / `get_document`），版本事实来自 `npm view`。
>
> **已定决策（2026-12-08）**：主色橙色 `#ff9800`；界面字体用参考项目同款 fusion-pixel 并按语言切换字形；语言数量与代码和参考项目完全一致（12 种）；语言记录在同域下与参考项目互通；图标走 Google 字体图标镜像站。详见第 9 节「已定决策与落地规格」。

---

## 0. 结论摘要

| 维度 | 参考项目共识 | 本项目现状 | 改造难度 |
| --- | --- | --- | --- |
| UI 库 | MDUI 2 Web Components（CDN 或本地拷贝） | Tailwind 3.3 + daisyUI 3.9 | 中 |
| 骨架 | sticky `mdui-top-app-bar` + `main.page`（intro + 两栏 workspace）+ 自定义 `footer.site-footer` | `header` + 3 个 `section` + `footer`，无顶栏 | 低 |
| 配色 | `<html class="mdui-theme-dark">` + `setColorScheme('#ff9800')`，CSS 全走 `--mdui-color-*` token | 浅色，`#224463` / `rgb(246,247,248)` / daisyUI `mytheme` | 低 ✅ 已定 |
| 字体 | fusion-pixel 像素字体，按 `html[data-font-lang]` 切区域字形 | 系统字体栈 | 中 ✅ 已定 |
| 图标 | 裸 `<span class="material-symbols-outlined">` + gstatic 镜像 + 重试脚本 | 内联 SVG（仅 1 处） | 低 ✅ 已定 |
| 多语言 | 自写扁平 JSON 词典 + `data-i18n*` + `?lang=` > Cookie > `navigator.languages` | i18next，仅 zh/en，仅按 `navigator.language` | 高（工作量主要在译文）✅ 已定 |
| 弹窗/提示 | `mdui.snackbar()` / `mdui-dialog` | daisyUI `swap` + `alert` 假开关 | 低 |
| 响应式 | 两档：`≤1050px` 收窄右栏、`≤720px` 单列 + 顶栏 56px | `sm:` 断点 + canvas 宽高媒体查询 | 低 |

**最大的三个风险**：① Tailwind preflight / daisyUI 与 MDUI 样式互相污染；② 引入 MDUI 后自定义元素升级前的 FOUC；③ **fusion-pixel 与 canvas 名牌字体（RoG2 / GlowSans）共存**——界面字体走 `body`/`button`/`input` 级声明是安全的，但绝不能写 `* { font-family }`，且 canvas 的显式字体串必须原样保留。详见第 6 节。

---

## 1. 参考项目共识（可直接照抄的部分）

### 1.1 页面骨架

7 个项目**都没有**用 `mdui-layout` / `mdui-navigation-drawer` / `mdui-bottom-navigation` / `mdui-container` / `mdui-footer`，统一是手写 flex + grid：

```html
<html lang="zh-CN" class="mdui-theme-dark">
<body>
  <mdui-top-app-bar class="topbar">
    <a class="brand" href="./">品牌名</a>
    <mdui-top-app-bar-title class="bar-spacer"></mdui-top-app-bar-title>
    <div class="topbar-actions">
      <!-- 只放语言菜单 -->
      <mdui-dropdown class="language-dropdown">
        <mdui-button slot="trigger" variant="text" icon-only aria-label="语言：简体中文">
          <mdui-tooltip content="语言：简体中文">
            <span class="material-symbols-outlined" aria-hidden="true">translate</span>
          </mdui-tooltip>
        </mdui-button>
        <mdui-menu class="language-menu" selects="single" value="zh_hans">
          <mdui-menu-item value="zh_hans">简体中文</mdui-menu-item>
        </mdui-menu>
      </mdui-dropdown>
    </div>
  </mdui-top-app-bar>

  <main class="page">
    <div class="intro">
      <div class="eyebrow">ENGLISH EYEBROW</div>
      <h1 data-i18n="introTitle">标题</h1>
      <p data-i18n="intro">说明</p>
    </div>
    <section class="workspace">
      <div class="preview-column"><mdui-card variant="outlined" class="panel stage">…</mdui-card></div>
      <aside class="right"><mdui-card variant="outlined" class="panel">…</mdui-card></aside>
    </section>
  </main>

  <footer class="site-footer">
    <a class="footer-link" href="…">链接</a>
    <span class="footer-sep" aria-hidden="true">|</span>
    <a class="footer-link" href="…">链接</a>
  </footer>
</body>
```

出处：`mc-skin-wallpapers-creator/index.html:33-178`、`minecraft-resource-lang-key-translator/index.html:39-89`、`cube-3d-text/index.html:51-56`、`mc-achievement-generator/static/css/base.css:4-12`。

关键 CSS（照抄）：

```css
body{margin:0;min-height:100vh;display:flex;flex-direction:column;
  background-color:rgb(var(--mdui-color-background));color:rgb(var(--mdui-color-on-background))}
mdui-top-app-bar{position:sticky;top:0;z-index:20;min-height:72px;padding:16px 34px;gap:16px;
  background:rgb(var(--mdui-color-surface))}
.site-footer{margin-top:auto;text-align:center;padding:20px 34px;font-size:13px;line-height:1.7;
  border-top:1px solid rgb(var(--mdui-color-outline-variant));color:rgb(var(--mdui-color-on-surface-variant))}
.workspace{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:22px;align-items:start}
@media (max-width:1050px){.workspace{grid-template-columns:minmax(0,1fr) 250px}}
@media (max-width:720px){
  mdui-top-app-bar{min-height:56px;padding:10px 12px;gap:10px}
  .workspace{display:flex;flex-direction:column;padding:0 12px 24px;gap:12px}
}
```

### 1.2 配色

7 个项目完全一致，**固定深色 + 橙色主色，没有深浅切换按钮，没有 `data-theme`**：

```html
<html lang="zh-CN" class="mdui-theme-dark">
<script src="…/mdui.global.js"></script>
<script>mdui.setColorScheme('#ff9800');</script>
```

- 自定义 CSS 一律用 token：`rgb(var(--mdui-color-primary))`、`rgb(var(--mdui-color-on-surface-variant))`，不写死颜色。
- `cube-3d-text` 因为 `setColorScheme` 会生成 `mdui-custom-color-scheme-4294940672-0` 类，额外手工覆盖了 `--mdui-color-primary-light/dark`、`--mdui-color-primary-container-light/dark`（`static/css/app.css:783-944`）。
- `minecraft-skin-pack-creator` 走另一条路：在 `:root` 覆盖 `--mdui-color-primary-* / secondary-* / tertiary-*`（浅深各一套），并把 `a` 颜色指向 primary。**只改 primary 时，`tonal` 按钮（用 secondary-container）和链接仍是紫色/浏览器蓝**（`AGENTS.md:57`）。

### 1.3 字体

fusion-pixel 像素字体（CDN `@font-face`），按 `html[data-font-lang]` 切区域字形：

```css
:root{--fusion-pixel-font:'FusionPixelHans','FusionFallbackHans',"Microsoft YaHei",sans-serif}
:root[data-font-lang="ja"]{--fusion-pixel-font:'FusionPixelJA','FusionFallbackJA',…}
:root[data-font-lang="zh_hant"],:root[data-font-lang="yue"],:root[data-font-lang="lzh"]{…'FusionPixelHant'…}
:root[data-font-lang="ko"]{…'FusionPixelHans','FusionFallbackHans','Malgun Gothic',…}
body,button,input,textarea,select{font-family:var(--fusion-pixel-font);font-weight:normal}
```

出处：`cdpack-generator/static/css/fonts.css:1-71`。

**已知的坑（两个）**：
1. 像素字体没有多级字重，必须固定 `font-weight: normal`，否则浏览器合成加粗会发虚。
2. 如果 CSS 里出现 `* { font-family: … !important }` 会污染图标字形，必须在布局 CSS 里抢回来：
   `.material-symbols-outlined{font-family:'Material Symbols Outlined',sans-serif !important}`（`3d-totem-generator/src/style/mdui-layout.css:29-33`）。

### 1.4 图标

统一 Material Symbols **Outlined**，且**不用 `mdui-icon`**，而是裸 span：

```html
<link rel="preconnect" href="https://gstatic.aby.pub" crossorigin>
<link rel="stylesheet"
      href="https://gstatic.aby.pub/css2?family=Material+Symbols+Outlined:FILL@0..1&display=swap"
      media="print" onload="this.media='all'" data-icon-font>
<script src="./static/js/icon-font.js"></script>
```

`icon-font.js` 最多重试 10 次，并用 `document.fonts.load` 确认 woff2 真取到才算成功（`cdpack-generator/static/js/icon-font.js:20-49`）。

icon-only 按钮必须显式锁尺寸，否则顶栏会被挤爆、窄屏横向溢出：

```css
mdui-top-app-bar mdui-button[icon-only]{flex:0 0 40px;width:40px;min-width:40px;max-width:40px;
  height:40px;padding:0;margin:0;--shape-corner:50%}
mdui-top-app-bar mdui-button[icon-only]::part(button){width:40px;min-width:40px;max-width:40px;
  height:40px;padding:0;margin:0;border-radius:50%}
```

### 1.5 多语言

全部自写字典，**没有 i18next**。同一套 `i18n.js`（约 300 行 + 初始化约 200 行）被 5 个项目复用：

- 词典：`static/i18n/<code>.json`，**扁平 camelCase 键**（`introTitle`、`searchScope`、`footerLicenseName`）。
- 语言清单（12 种）：`zh_hans / zh_meme / zh_hant / yue / lzh / lzh_hans / ja / ko / en_us / ru / id / de`；`lzh_hans` 由 `lzh.json` 经 `simplified.js` 逐字转换生成（`DERIVED_LANGUAGES`）。
- 绑定属性：`data-i18n` / `data-i18n-label` / `data-i18n-aria-label` / `data-i18n-content` / `data-i18n-placeholder` / `data-i18n-title`；动态文案走 `t(key, params)`，支持 `{name}` 插值。
- 回退链：当前词典 → `zh_hans` 基础词典 → 调用方默认值，**永不抛错**（`i18n.js:124-131`）。
- 语言优先级：`URL ?lang=` > Cookie `mcnekoLanguage`（`Path=/; SameSite=Lax; Secure`）> 旧 Cookie（`wallpaperLanguage` 等）> 旧 `localStorage.language` > `navigator.languages`。
- `?lang=` 既接受内部码 `en_us`，也接受 BCP47（`en` / `zh-TW`）；识别失败回退 Cookie。首屏识别后用 `history.replaceState` 把实际语言**写回 URL**。
- 跨标签页同步：localStorage `mcnekoLanguageSync` 的 `storage` 事件 + `visibilitychange` / `focus` 时重读 Cookie（`i18n.js:956-983`）。
- `setLanguage` 同步：`document.documentElement.lang`、`dataset.fontLang`、`document.title`、description/keywords meta、OG/Twitter、JSON-LD。
- 语言按钮位置：**统一在顶栏右侧 `.topbar-actions`**，图标 `translate`。
- 语言菜单监听 `mdui-menu` 的 `change` 事件，而不是逐项 `click`（菜单项内部焦点元素会拦截 click，`i18n.js:1070-1075`）。

### 1.6 弹窗 / 提示 / 加载

- Toast：全局 `mdui.snackbar({ message })`（或 npm 版 `import { snackbar } from 'mdui'`）。
- 确认框：`mdui-dialog`，属性用连字符（`close-on-overlay-click` / `close-on-esc`），按钮放 `slot="action"`。
- 加载态：`mdui-circular-progress`（不给 `value` 即不确定态）。
- 折叠面板：`mdui-collapse` + `mdui-collapse-item`。

### 1.7 MDUI 引入方式（4 种，参考项目分布）

| 方式 | 项目 |
| --- | --- |
| CDN `cdn.jsdmirror.com/npm/mdui@2.1.4/mdui.css` + `mdui.global.js` | mc-achievement、cdpack、mc-skin-wallpapers |
| CDN `mdui@2`（浮动大版本） | minecraft-resource-lang-key-translator、minecraft-skin-pack-creator |
| 本地 `./libarries/mdui.css` + `mdui.global.js` | 3d-totem-generator |
| 本地 `static/css/mdui.css` + `static/js/vendor/mdui.global.js`（从 `node_modules/mdui/mdui.global.js` 拷贝） | cube-3d-text |

**本项目是 Vite 工程，应走 npm 包**（`npm i mdui`，当前 latest `2.1.5`），并且**不要再引 CDN `mdui.global.js`**，否则 custom element 重复注册会 crash（`cube-3d-text/migrations/HTML-MIGRATION-PLAN.md:289` 记录过这个事故）。

---

## 2. 本项目现状清单（改造要动的地方）

### 2.1 依赖与构建

- `package.json`：Vite `^4.4.5`、TypeScript `^5.0.2`、Tailwind `^3.3.3`、daisyUI `^3.9.1`、autoprefixer、i18next `^23.5.1`、lodash-es。
- **`node_modules` 当前不存在**，任何改造前都要先 `npm install`。
- `vite.config.ts` 只自定义了产物文件名（`assets/ba-logo-[name]-[hash]`），**没有 `server.https` 配置**。
- `tsconfig.json`：`strict`、`noUnusedLocals`、`noUnusedParameters`、`moduleResolution: "bundler"`、`allowImportingTsExtensions`、`lib: ["ES2020","DOM","DOM.Iterable"]`。

### 2.2 `index.html` 里的 daisyUI / Tailwind 类（全部要替换）

| 位置 | 现有写法 | MDUI 对应 |
| --- | --- | --- |
| 顶栏 | `<header><h1 class="… mt-24 mb-20 …">` | `mdui-top-app-bar` + `.intro` |
| 画布容器 | `.canvas-wrapper flex place-content-center` / `.relative my-auto` | `mdui-card.panel.stage` |
| 加载遮罩 | `#loading` + `backdrop-blur-sm bg-slate-400/5` + `loading loading-spinner loading-lg` | `mdui-circular-progress` |
| 两个文字输入 | `<input class="input input-bordered input-md input-primary">` | `mdui-text-field` |
| 透明背景 | `<input type="checkbox" class="toggle toggle-primary" id="transparent">` + `label cursor-pointer label` | `mdui-switch` |
| 高级设置 | `collapse collapse-arrow bg-base-100` + `<input type="checkbox">` + `collapse-title` / `collapse-content` | `mdui-collapse` + `mdui-collapse-item` |
| X / Y 偏移 | `<input type="number" class="input input-bordered input-sm input-primary">` | `mdui-text-field type="number"`（或 `mdui-slider`） |
| 保存 / 复制 | `<button class="btn btn-primary">` | `mdui-button` |
| 复制成功提示 | `label.swap` + `#message-switch` checkbox + `alert alert-success swap-on` + 内联 SVG | `snackbar({ message })` |
| 页脚 | `footer` + `section` + `list-disc` | `footer.site-footer` + `|` 分隔链接 |
| 字体声明 | `<link href="fonts/RoGSans/font.css">` + `<link href="fonts/GlowSans/font.css">` | 保留（canvas 字体，不可动） |

### 2.3 源码里对 daisyUI / Tailwind 的硬依赖

- `src/canvas.ts:37-42`：`loading.classList.remove('hidden')` / `add('hidden')` —— **依赖 Tailwind 的 `hidden` 工具类**。若移除 Tailwind，必须换成自定义 `.hide{display:none!important}` 并同步改这两行。
- `src/canvas.ts:238-240`：通过 `#message-switch` 这个 checkbox 的 `checked` 控制提示显隐（daisyUI `swap` 机制）—— 换成 snackbar 后这段整体删除。
- `src/canvas.ts:127-148`：输入法处理用原生 `compositionstart` / `compositionend` + `el.hasAttribute('composing')` + `debounce(…, 300)`，直接绑在 `HTMLInputElement` 上。换成 `mdui-text-field` 后**这是最需要实测的一处**（见 6.4）。
- `src/canvas.ts:156-165`：`#graphX` / `#graphY` 用 `parseInt(gx.value)`，`input` 事件即时重绘。
- `src/i18n.ts`：i18next `init` + `document.querySelectorAll('.i18n')` 遍历写 `textContent`；语言只按 `navigator.language` 判断 `zh` / `en`，**没有切换入口、没有持久化、没有 URL 参数**。
- `src/vite-env.d.ts`：`window.halo` / `window.cross` 全局声明。
- `src/style.css`：`:root` 写死 `color:#224463; background-color:rgb(246,247,248)`（浅色），与 MDUI 深色 token 冲突。
- `tailwind.config.js`：daisyUI `mytheme`（`primary:#53bcfe`、`secondary:#2b2b2b`、`base-100:#fff`），`content` 只扫 `index.html` + `src/**`。

### 2.4 字体资源现状（**重要**）

- `public/fonts/RoGSans/font.css` 存在且被 git 跟踪，引用 `./RoGSanSrfStd-Bd_other_mod.woff2` 与 `./RoGSanSrfStd-Bd_CJK.woff2`。
- `.gitignore` 有 `public/fonts/*/*` + `!public/fonts/RoGSans/font.css`，**两个 woff2 实体文件不入库**。
- **`public/fonts/GlowSans/` 目录不存在**，但 `index.html:8` 引用了 `fonts/GlowSans/font.css` → 当前是 404。
- `src/canvas.ts:14` 的 canvas 字体串里引用了 `GlowSansSC-Normal-Heavy_diff`，`src/utils/loadFont.ts` 也会 `document.fonts.load(… GlowSansSC-Normal-Heavy_diff)`。
- 字体切片脚本 `script/font-difference.js` / `slice-font.js` / `export-CJK.js` 依赖 `fonteditor-core` / `fontmin` / `font-slice`，**这些都不在 `package.json` 里**，且源文件路径写的是 `../public/*.otf`（与当前目录结构不符）。

> 结论：改造 UI 时**不要动 canvas 字体链路**，但要知道当前仓库状态下中文字形很可能走的是系统回退字体。这是独立于 UI 改造的既有隐患。

---

## 3. 组件映射与 API 要点（已用 mdui MCP 核对）

| 用途 | 组件 | 关键 API（已核实） |
| --- | --- | --- |
| 顶栏 | `mdui-top-app-bar` | props `variant`（`center-aligned`/`small`/`medium`/`large`）、`hide`、`shrink`、`scrollBehavior`（`hide`/`shrink`/`elevate`）、`scrollTarget`；slot：默认；CSS 变量 `--shape-corner`、`--z-index`。**无 `::part`** |
| 标题占位 | `mdui-top-app-bar-title` | 参考项目只把它当 `.bar-spacer` 用 |
| 卡片 | `mdui-card` | props `variant`（`elevated`/`filled`/`outlined`）、`clickable`、`href`、`download`、`target`、`disabled`；CSS 变量 `--shape-corner`。**无 `::part`**，只能靠外层 class 调 |
| 文本框 | `mdui-text-field` | props `variant`（`filled`/`outlined`）、`type`、`value`、`defaultValue`、`label`、`placeholder`、`helper`、`helperOnFocus`、`clearable`、`clearIcon`、`endAligned`、`prefix`、`suffix`、`icon`、`endIcon`、`rows`、`autosize`、`minRows`/`maxRows`、`minlength`/`maxlength`、`counter`、`min`/`max`/`step`、`pattern`、`readonly`、`disabled`、`required`、`autocomplete`、`inputmode`、`valueAsNumber`、`autofocus`、`tabIndex`；事件 `focus` `blur` `change` `input` `invalid` `clear`；slot `icon` `end-icon` `error-icon` `prefix` `suffix` `clear-button` `clear-icon` `helper`；part `container` `icon` `end-icon` `label` `input` `clear-button` `supporting` `helper` `error` `counter` |
| 开关 | `mdui-switch` | props `checked`、`defaultChecked`（仅 JS）、`disabled`、`checkedIcon`/`uncheckedIcon`、`required`、`name`、`value`；事件 `focus` `blur` `change` `input` `invalid`；part `track` `thumb` `unchecked-icon` `checked-icon` |
| 折叠面板 | `mdui-collapse` | props `accordion`、`value`（**非手风琴时为 `string[]`，只能设 JS 属性**）、`disabled`；事件 `change` |
| 折叠项 | `mdui-collapse-item` | props `value`、`header`、`disabled`、`trigger`；事件 `open` `opened` `close` `closed`；slot 默认 + `header`；part `header` `body` |
| 按钮 | `mdui-button` | props `variant`（`elevated`/`filled`/`tonal`/`outlined`/`text`）、`fullWidth`、`icon`、`endIcon`、`href`、`download`、`target`、`rel`、`disabled`、`loading`、`type`、`name`、`value`、`form`…；事件 `focus` `blur` `invalid`；slot 默认 + `icon` + `end-icon`；part `button` `label` `icon` `end-icon` `loading`；CSS 变量 `--shape-corner` |
| 下拉 | `mdui-dropdown` | props `open`、`disabled`、`trigger`（`click`/`hover`/`focus`/`contextmenu`/`manual`）、`placement`、`stayOpenOnClick`、`openDelay`、`closeDelay`、`openOnPointer`；事件 `open` `opened` `close` `closed`；slot 默认 + `trigger`；part `trigger` `panel` |
| 菜单 | `mdui-menu` | props `selects`（`single`/`multiple`）、`value`（**`multiple` 时只能设 JS 属性**）、`dense`、`submenuTrigger`；事件 `change` |
| 提示 | `mdui-tooltip` | props `variant`（`plain`/`rich`）、`placement`、`content`、`headline`、`trigger`、`disabled`、`open`、`openDelay`、`closeDelay`；事件 `open` `opened` `close` `closed`；slot 默认 + `headline` + `content` + `action`；part `popup` `headline` `content` `action` |
| 消息条 | `mdui-snackbar` | props `open`、`placement`、`action`、`actionLoading`、`closeable`、`closeIcon`；slot 默认 + `action` + `close-button` + `close-icon`；part `message` `action` `close-button` `close-icon`；CSS 变量 `--shape-corner`、`--z-index` |
| 加载 | `mdui-circular-progress` | props `max`（默认 1）、`value`（**不设即不确定态**） |

已核实的图标 code（`variant=outlined`）：`translate--outlined`、`download--outlined`、`content_copy--outlined`、`settings--outlined`、`open_in_new--outlined`。

MDUI 可从包根导入的函数：`$`、`dialog`、`alert`、`confirm`、`prompt`、`snackbar`、`getTheme`、`setTheme`、`getColorFromImage`、`setColorScheme`、`removeColorScheme`、`loadLocale`、`setLocale`、`getLocale`、`throttle`、`observeResize`、`breakpoint`。

引入方式（官方文档）：

```js
// 全量
import 'mdui/mdui.css';
import 'mdui';
// 按需（体积更小，CSS 仍需全量引入）
import 'mdui/mdui.css';
import 'mdui/components/button.js';
import { snackbar } from 'mdui/functions/snackbar.js';
```

MDUI 自身的多语言（内部 a11y 文案）：

```js
import { loadLocale } from 'mdui/functions/loadLocale.js';
loadLocale((locale) => import(`../node_modules/mdui/locales/${locale}.js`));
// 切换后 setLocale('zh-cn')，可监听 window 的 mdui-localize-status 事件（detail.status: loading/ready/error）
```

深色模式：`<html class="mdui-theme-dark">`，或 `mdui-theme-auto` 跟随系统；也支持局部 `mdui-theme-light`。

---

## 4. 目标 UI 方案（建议）

### 4.1 布局

沿用参考项目外壳，业务结构保持本项目「预览在上、控件在下」的直觉，但桌面端改成两栏：

- 顶栏 `mdui-top-app-bar.topbar`：品牌名 + `.bar-spacer` + `.topbar-actions`（只放语言菜单）。
- `main.page`：
  - `.intro`：`.eyebrow`（英文小标）+ `h1` + `p`。
  - `section.workspace`：
    - 左 `.preview-column`：`mdui-card.panel.stage` 包 canvas + `mdui-circular-progress` 遮罩。
    - 右 `aside.right`：`mdui-card.panel` 放两个 `mdui-text-field`、`mdui-switch`、`mdui-collapse`（X/Y）、`mdui-button`（保存 / 复制）。
- `footer.site-footer`：字体说明 + GitHub 链接，`|` 分隔。

### 4.2 配色（✅ 已定：橙色）

- 主题：`<html lang="zh-CN" class="mdui-theme-dark">`（与 7 个参考项目一致，**固定深色，不做深浅切换**）。
- 主色：`setColorScheme('#ff9800')`，与同域其它工具完全一致。
- 自定义 CSS 一律用 `rgb(var(--mdui-color-*))`，不写死颜色。
- **`setColorScheme` 只改 primary 派生色**，`tonal` 按钮（用 `secondary-container`）与链接默认仍是 MDUI 的紫色/蓝。参考项目做法：只在需要时覆盖 `--mdui-color-secondary-*` / `--mdui-color-tertiary-*`（`minecraft-skin-pack-creator` 在 `:root` 覆盖浅深两套）。本项目若不引入 `tonal` 按钮可先不管。
- canvas 非透明时底色是纯白 `#fff`，深色页面里会很刺眼。建议**默认开启透明背景**，或给 `.stage` 加棋盘格底纹（参考项目有 `preview.css` 棋盘格先例）。
- `src/style.css` 现有的 `:root { color:#224463; background-color:rgb(246,247,248) }` 必须删除，否则会覆盖 MDUI 的 `--mdui-color-on-background` / `--mdui-color-background` 观感。

### 4.3 字体（✅ 已定：fusion-pixel，按语言切换字形）

照抄 `cdpack-generator/static/css/fonts.css` 全文（`@font-face` 走 `cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/…`）：

```css
/* 主字体 */
@font-face { font-family:'FusionPixelJA';   src:url('https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/fusion-pixel-12px-proportional-ja.ttf.woff2') format('woff2'); font-display:swap; }
@font-face { font-family:'FusionPixelHans'; src:url('https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/fusion-pixel-12px-proportional-zh_hans.otf.woff2') format('woff2'); font-display:swap; }
@font-face { font-family:'FusionPixelHant'; src:url('https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/fusion-pixel-12px-proportional-zh_hant.otf.woff2') format('woff2'); font-display:swap; }
/* 回退字体：主字体缺字时补全汉字与假名 */
@font-face { font-family:'FusionFallbackJA';   src:url('https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/Unifont-JP.woff2') format('woff2'); font-display:swap; }
@font-face { font-family:'FusionFallbackHans'; src:url('https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/Unifont-T.woff2') format('woff2'); font-display:swap; }
@font-face { font-family:'FusionFallbackHant'; src:url('https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/Unifont.woff2') format('woff2'); font-display:swap; }

:root { --fusion-pixel-font:'FusionPixelHans','FusionFallbackHans',"Microsoft YaHei",sans-serif; }
:root[data-font-lang="ja"] { --fusion-pixel-font:'FusionPixelJA','FusionFallbackJA',"Microsoft YaHei",sans-serif; }
:root[data-font-lang="zh_hant"], :root[data-font-lang="yue"], :root[data-font-lang="lzh"] { --fusion-pixel-font:'FusionPixelHant','FusionFallbackHant',"Microsoft YaHei",sans-serif; }
:root[data-font-lang="zh_hans"] { --fusion-pixel-font:'FusionPixelHans','FusionFallbackHans',"Microsoft YaHei",sans-serif; }
:root[data-font-lang="ko"] { --fusion-pixel-font:'FusionPixelHans','FusionFallbackHans','Malgun Gothic',"Microsoft YaHei",sans-serif; }

body { font-family: var(--fusion-pixel-font); font-weight: normal; }
button, input, textarea, select { font-family: var(--fusion-pixel-font); font-weight: normal; }
```

`html[data-font-lang]` 由 i18n 在语言初始化与切换时写入，映射关系（照抄参考项目注释）：

| `data-font-lang` | 字形 |
| --- | --- |
| `ja` | JA |
| `zh_hant` / `yue` / `lzh` | Hant |
| `ko` | Hans + `Malgun Gothic`（像素字体与 Unifont 都没有谚文） |
| `zh_hans` 及列表外语言（含 `zh_meme` / `lzh_hans` / `en_us` / `ru` / `id` / `de`） | Hans（默认兜底） |

**必须遵守的三条**：

1. **像素字体没有多级字重，固定 `font-weight: normal`**，否则浏览器合成加粗会发虚。
2. **绝不写 `* { font-family: … }`**。只在 `body` / `button` / `input` / `textarea` / `select` 上声明——canvas 用的是显式字体串（`src/canvas.ts:14`），不受影响；MDUI 组件内部在 shadow DOM 里，也不受 `body` 继承影响（但 `mdui-button` 等的 `::part` 会继承，见第 3 条）。
3. **必须抢回图标字形**：`.material-symbols-outlined { font-family:'Material Symbols Outlined', sans-serif !important; }`。因为 `button` / `input` 上的 `font-family` 会通过继承命中按钮里的图标 span。

**与 canvas 名牌字体的隔离验证**：`src/canvas.ts:14` 的字体串是 `xxx 84px 'RoGSans-...', 'GlowSansSC-Normal-Heavy_diff', sans-serif` 这类显式声明，canvas 2D 绘制不看 CSS 继承，所以只要不改这个字符串、不写 `* { font-family }`，界面字体**不会**影响 logo 渲染。但 `src/utils/loadFont.ts` 里 `document.fonts.load(...)` 的调用参数也必须原样保留。

### 4.4 图标（✅ 已定：Google 字体图标镜像站）

照抄参考项目的 `<link>` + 兜底重试脚本：

```html
<link rel="preconnect" href="https://gstatic.aby.pub" crossorigin>
<link rel="stylesheet"
      href="https://gstatic.aby.pub/css2?family=Material+Icons&family=Material+Symbols+Outlined:FILL@0..1&display=swap"
      media="print" onload="this.media='all'" data-icon-font>
<script src="./src/utils/icon-font.js"></script>
```

用法统一为**裸 span，不使用 `mdui-icon`**：

```html
<span class="material-symbols-outlined" aria-hidden="true">translate</span>
<span class="material-symbols-outlined" aria-hidden="true">download</span>
<span class="material-symbols-outlined" aria-hidden="true">content_copy</span>
<span class="material-symbols-outlined" aria-hidden="true">expand_more</span>
```

重试脚本逻辑（照抄 `cdpack-generator/static/js/icon-font.js`，移植为 TS 时注意 `var`→`const` 不影响行为）：

- `CSS_URL = 'https://gstatic.aby.pub/css2?family=Material+Icons&family=Material+Symbols+Outlined:FILL@0..1&display=swap'`
- `MAX_ATTEMPTS = 10`、`RETRY_DELAY = 1000`、`FIRST_WAIT = 3000`
- 页面自带 `<link data-icon-font>` 算第 1 次请求；`link.sheet` 已存在则视为已加载。
- **成功判定必须用 `document.fonts.load('24px "Material Symbols Outlined"', 'search')` 且 `faces.length > 0`**——CSS 加载成功但 woff2 失败也要重试。
- 失败时**必须 `link.remove()`**：FontFace 会停在 error 状态，不连样式表一起移除下次重试不会重新请求字体文件。
- 重试 URL 带递增 `&iconRetry=N` 避开失败缓存。
- 重试满 10 次后停止，不再发任何请求（**不显示错误提示**——参考项目如此；如需更友好可加一行 console.warn）。

需要用到的图标 code（已用 mdui MCP 核对 `variant=outlined`）：`translate--outlined`、`download--outlined`、`content_copy--outlined`、`settings--outlined`、`open_in_new--outlined`、`expand_more--outlined`。**注意**：裸 span 写法里**不带 `--outlined` 后缀**（后缀是 `mdui-icon` 的 `name` 属性语法），直接写 `translate` / `download` / `content_copy` / `expand_more`。

icon-only 按钮尺寸必须锁死（照抄 `cdpack-generator/static/css/style.css:106-127`）：

```css
.topbar-actions { display:flex; align-items:center; flex:0 0 auto; gap:6px; }
.language-dropdown { flex:0 0 auto; min-width:0; }
.topbar-actions mdui-button[icon-only] {
  flex: 0 0 40px; width: 40px; min-width: 40px; max-width: 40px;
  height: 40px; padding: 0; margin: 0; --shape-corner: 50%;
}
.topbar-actions mdui-button[icon-only]::part(button) {
  width: 40px; min-width: 40px; max-width: 40px;
  height: 40px; padding: 0; margin: 0; border-radius: 50%;
}
.language-dropdown .material-symbols-outlined { font-size: 22px; }
.language-menu { max-height: min(60vh, 360px); overflow-y: auto; overscroll-behavior: contain; }
/* ≤720px 收窄到 36px */
```

### 4.5 多语言（✅ 已定：12 种、与参考项目同码同 Cookie、跨工具同步）

#### 4.5.1 语言清单（必须逐字一致）

```ts
const LANGUAGE_CODES = ['zh_hans','zh_meme','zh_hant','yue','lzh','lzh_hans','ja','ko','en_us','ru','id','de'];
const LANGUAGE_LABELS = {
  zh_hans: '简体中文', zh_meme: '梗体中文', zh_hant: '繁體中文', yue: '粵語', lzh: '文言', lzh_hans: '简体文言',
  ja: '日本語', ko: '한국어', en_us: 'English (US)', ru: 'Русский', id: 'Bahasa Indonesia', de: 'Deutsch'
};
const LANGUAGE_LOCALES = {
  zh_hans: 'zh-CN', zh_meme: 'zh-CN', zh_hant: 'zh-TW', yue: 'yue-Hant-HK', lzh: 'lzh-Hant', lzh_hans: 'lzh-Hans',
  ja: 'ja-JP', ko: 'ko-KR', en_us: 'en-US', ru: 'ru-RU', id: 'id-ID', de: 'de-DE'
};
// 简体文言不单独维护词典：加载时把 lzh.json 逐字转换为简体
const derivedLanguages = { lzh_hans: 'lzh' };
```

- **语言代码同时作为词典文件名和共享记录的值**，所以必须与参考项目完全一致，否则同域同步会互相读到无效值。
- `lzh_hans` 需要移植参考项目的 `static/i18n/simplified.js`（`TRADITIONAL_TO_SIMPLIFIED` 转换表 + `toSimplified()`）。该表是按 cdpack 词典实际出现的汉字离线生成的，本项目词典若出现表外的繁体字，**需要重新生成这张表**（用 OpenCC t→cn）。移植时把 `lzh.json` 与 `lzh_hans` 的派生关系原样保留。
- 12 份词典文件：`zh_hans / zh_meme / zh_hant / yue / lzh / ja / ko / en_us / ru / id / de`（`lzh_hans` 不单独建文件）。

#### 4.5.2 共享与同步机制（必须逐字一致，否则跨工具不同步）

```ts
const LANGUAGE_COOKIE = 'mcnekoLanguage';           // 共享记录名，不可改
const LANGUAGE_COOKIE_SECONDS = 60 * 60 * 24 * 365;
const LEGACY_LANGUAGE_COOKIES = ['wallpaperLanguage','achievementLanguage','langKeyLanguage','skinpackLanguage'];
const LANGUAGE_SYNC_KEY = 'mcnekoLanguageSync';     // localStorage 广播键，不可改
const LEGACY_LANGUAGE_CODES = { zh_CN:'zh_hans', zh_TW:'zh_hant', en_US:'en_us', ja_JP:'ja', ko_KR:'ko', ru_RU:'ru', id_ID:'id' };
```

写入（仅在**手动切换**或**迁移历史记录**时写，读取时不写）：

```ts
function saveLanguageCookie(code) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${LANGUAGE_COOKIE}=${encodeURIComponent(code)}; Max-Age=${LANGUAGE_COOKIE_SECONDS}; Path=/; SameSite=Lax${secure}`;
  localStorage.setItem(LANGUAGE_SYNC_KEY, `${code}:${Date.now()}`);
  localStorage.setItem('language', code);
}
```

- Cookie **不写 `Domain`**、`Path=/`：同一主机下所有路径和端口都能读取（这是跨工具互通的关键）。
- 跨标签页/跨工具同步三条通道：`storage` 事件（`LANGUAGE_SYNC_KEY`）→ `visibilitychange` 重新可见时重读 Cookie → `window.focus` 时重读 Cookie。**后两条是兜底**，因为 Cookie 没有变更事件、且 `storage` 事件不跨端口。
- 跟随切换时**只刷新本页，不写 Cookie 不广播**，避免来回弹。
- `appliedLanguageBaseline` 记录已应用的共享语言，用来判断是否需要跟随。

#### 4.5.3 语言优先级链（照抄）

```
URL ?lang=  →  共享 Cookie mcnekoLanguage  →  历史 Cookie（wallpaperLanguage 等）  →  旧 localStorage.language  →  navigator.languages
```

- `?lang=` 只接受**已支持的内部码**（`en_us` 这类），`trim().toLowerCase()` 后精确匹配 `isLanguage()`；不识别则**回退共享 Cookie**（不是回退浏览器语言）。
- 首屏识别成功后用 `history.replaceState` 把实际语言写回 `?lang=`，保留其它参数与锚点。
- `matchLanguage(tags)` 照抄参考项目：`yue` / `zh-yue` → `yue`；`zh-meme` → `zh_meme`；`ja`→`ja`；`ko`→`ko`；`en`→`en_us`；`ru`→`ru`；`de`→`de`；`id`/`in`→`id`；`zh`+`hant|tw|hk|mo` → `zh_hant`，否则 `zh_hans`。**全部识别不了时返回 `en_us`**。
- 首次成功加载后，只有在「非 URL 指定」且「命中的是历史 Cookie 或旧 localStorage」时才提升为共享记录；URL 明确指定的不覆盖共享记录。

#### 4.5.4 词典组织与绑定

- 词典放 `src/locales/<code>.json`。参考项目 cdpack 是**嵌套**结构（`meta.description`、`info.toggle`），`lookup` 按 `.` 逐层取；`mc-skin-wallpapers` 等是**扁平 camelCase**。本项目键少，建议**扁平 camelCase**（与多数参考项目一致），`lookup` 仍支持点号路径以便兼容。
- 绑定属性：`data-i18n`（textContent）、`data-i18n-label`、`data-i18n-aria-label`、`data-i18n-content`、`data-i18n-placeholder`、`data-i18n-title`。
- 回退链：当前词典 → `zh_hans` 基础词典 → 调用方默认值，**永不抛错**。
- 动态文案 `t(key, params)` 支持 `{name}` 插值。
- **MDUI 组件属性（`label` / `helper` / `placeholder` / `headline` / `content`）建议赋 JS 属性**以触发重绘；`aria-*` 只能写 attribute。
- `updateUI()` 里 `document.documentElement.lang = LANGUAGE_LOCALES[code]`，`document.documentElement.dataset.fontLang = code`（**这是字体切换的唯一开关**），同步 `document.title`、description/keywords meta。

#### 4.5.5 语言菜单（照抄，放在顶栏右侧 `.topbar-actions`）

```ts
const langDropdown = document.createElement('mdui-dropdown');
langDropdown.className = 'language-dropdown';
const langTrigger = document.createElement('mdui-button');
langTrigger.setAttribute('slot','trigger');
langTrigger.setAttribute('variant','text');
langTrigger.setAttribute('icon-only','');
langTrigger.setAttribute('aria-label', initialHint);
const langTooltip = document.createElement('mdui-tooltip');
langTooltip.setAttribute('content', initialHint);
const langIcon = document.createElement('span');
langIcon.className = 'material-symbols-outlined';
langIcon.setAttribute('aria-hidden','true');
langIcon.textContent = 'translate';
// …
const langMenu = document.createElement('mdui-menu');
langMenu.className = 'language-menu';
langMenu.setAttribute('selects','single');
LANGUAGE_CODES.forEach(code => {
  const item = document.createElement('mdui-menu-item');
  item.setAttribute('value', code);
  item.textContent = LANGUAGE_LABELS[code];
  langMenu.appendChild(item);
});
// 必须监听菜单的 change，而不是逐项 click：菜单项内部焦点元素会拦截 click
langMenu.addEventListener('change', () => {
  const code = langMenu.value;
  if (!code || code === i18n.currentLang) return;
  i18n.changeLang(code);
});
```

- 提示文案 `languageHint(code)`：`label` 含 CJK 字符时用全角冒号 `：`，否则半角 `: `。
- `syncLanguageSelector(code)`：确保 `selects="single"`、同步 `langMenu.value` 与每个 `menu-item.selected`、同步 trigger 的 `aria-label` 与 tooltip 的 `content`。
- **监听 `mdui-menu` 的 `change` 而非 `mdui-menu-item` 的 `click`**（菜单项内部焦点元素会拦截 click）。

#### 4.5.6 MDUI 内部文案

MDUI 组件内部 a11y 文案默认英文，需要：

```ts
import { loadLocale } from 'mdui/functions/loadLocale.js';
import { setLocale } from 'mdui/functions/setLocale.js';
loadLocale((locale) => import(`mdui/locales/${locale}.js`));
// 语言切换时：setLocale(LANGUAGE_LOCALES[code])  // 例如 'zh-CN' / 'ja-JP'
```

可监听 `window` 的 `mdui-localize-status` 事件（`detail.status`：`loading` / `ready` / `error`）。注意 MDUI 的 locale 码是 BCP47（`zh-CN`），与内部语言码（`zh_hans`）不同，需要一层映射。

#### 4.5.7 Vite 适配（与参考项目的唯一差异）

参考项目的 `i18n.js` 用 `fetch('./static/i18n/<code>.json')`。本项目是 Vite，改用静态 glob 导入，避免把 JSON 放 `public/` 绕过构建：

```ts
const dictionaries = import.meta.glob('../locales/*.json', { eager: false });
async function loadDictionary(code) {
  const source = derivedLanguages[code] || code;
  const loader = dictionaries[`../locales/${source}.json`];
  if (!loader) throw new Error(`missing dictionary: ${source}`);
  const raw = (await loader()) as Record<string, unknown>;
  // lzh_hans：逐字繁→简（只转字符串值，键保持原样）
  return derivedLanguages[code] ? convert(raw) : raw;
}
```

其余逻辑（缓存 `Map`、`loadToken` 防慢请求串台、`baseLangData` 兜底）原样移植。

#### 4.5.8 译文工作量提示

本项目 UI 文案很少（标题、两个输入框 label、透明背景开关、高级设置、X/Y 偏移、保存/复制按钮、复制成功提示、页脚字体说明、meta description/keywords），12 种语言 × 约 20 个键 ≈ 240 条短译文。其中 `zh_meme`（梗体中文）、`lzh`（文言）属于人工创作型语言，需要单独把关。

---

## 5. 改造清单（按文件）

| 文件 | 动作 |
| --- | --- |
| `package.json` | 新增 `mdui`（`^2.1.5`）；删除 `daisyui`、`tailwindcss`、`autoprefixer`、`postcss`、`i18next`（**不引入 `@mdui/icons`**，图标走 Google 镜像站） |
| `postcss.config.js` | 删除 |
| `tailwind.config.js` | 删除 |
| `index.html` | 整页重写为 MDUI 骨架；`<html lang="zh-CN" class="mdui-theme-dark">`；保留 `fonts/RoGSans/font.css` 与 `fonts/GlowSans/font.css` 两个 `<link>`；新增 fusion-pixel 的 `fonts.css` 与图标字体 `<link>`（均带 `media="print" onload="this.media='all'"`）；新增 `<script src="./src/utils/icon-font.js">` |
| `src/style.css` | 去掉 `@tailwind` 三段与写死的 `color`/`background-color`；新增 fusion-pixel `@font-face` + `--fusion-pixel-font` + `[data-font-lang]` 映射（照抄 4.3）；token 化布局 CSS（照抄 1.1）；`.material-symbols-outlined` 抢回字形；icon-only 按钮尺寸（照抄 4.4）；新增 `.hide`、`.stage` 棋盘格 |
| `src/main.ts` | `import 'mdui/mdui.css'` + 按需组件导入（`mdui/components/top-app-bar.js` 等）；`setColorScheme('#ff9800')`；`loadLocale`/`setLocale`；调用 i18n 初始化；创建语言下拉菜单 |
| `src/canvas.ts` | `#loading` 换成 `mdui-circular-progress` 显隐（`hidden` → `.hide`）；删除 `#message-switch` 逻辑改 `snackbar()`；`#textL`/`#textR`/`#graphX`/`#graphY`/`#transparent` 改为读 MDUI 组件属性（`.value` / `.checked`）并监听 `input`/`change` |
| `src/i18n.ts` | 重写：12 语言清单与标签/BCP47 映射、`?lang=` > Cookie > 旧 Cookie > 旧 localStorage > `navigator.languages` 优先级链、`import.meta.glob` 加载词典、`data-i18n*` 绑定、`t(key, params)`、写 `html[lang]` / `html[data-font-lang]` / `document.title` / meta、`history.replaceState` 写回 `?lang=`、跨标签页同步三条通道 |
| `src/i18n/simplified.ts` | 新增：移植参考项目 `simplified.js` 的繁→简转换表与 `toSimplified()`，供 `lzh_hans` 派生 |
| `src/locales/*.json` | 从 `zh.json` / `en.json` 改为 **11 个**文件：`zh_hans / zh_meme / zh_hant / yue / lzh / ja / ko / en_us / ru / id / de`（`lzh_hans` 由 `lzh` 派生，不建文件）；键名改扁平 camelCase；删除旧 `zh.json` / `en.json` |
| `src/utils/icon-font.ts` | 新增：移植参考项目 `icon-font.js` 的重试逻辑（10 次、`document.fonts.load` 判定、失败 `link.remove()`、`&iconRetry=N`） |
| `src/vite-env.d.ts` | 保留 `window.halo` / `window.cross`；按需补 `import.meta.glob` 类型（Vite client 类型已含） |
| `vite.config.ts` | 新增 `server.https`（mkcert 证书）+ `server.host`；端口按用户规则选（建议 `http 9610` / `https 9611`） |
| `README.md` | 更新技术栈说明（用户未要求，可选） |

> 注意：`src/i18n.ts` 若改成目录 `src/i18n/index.ts`，需要同步更新 `src/main.ts` 的 import 路径。

---

## 6. 坑与风险清单

### 6.1 高危（会直接导致页面坏掉）

1. **Tailwind / daisyUI 与 MDUI 冲突**
   - Tailwind preflight 会重置 `button` / `input` / `h1` 等基础样式，MDUI 组件内部有 shadow DOM，preflight 影响不到内部，但会影响 `mdui-card` / `mdui-top-app-bar` 的**宿主元素**盒模型。
   - daisyUI 的 `btn` / `input` / `collapse` / `toggle` / `swap` / `alert` / `loading` 类与 MDUI 无关但仍在 CSS 里，若保留 daisyUI 需确保不再被使用。
   - 建议：**彻底移除 Tailwind + daisyUI**（本项目只用到极少数工具类），而不是试图共存。若必须共存，Tailwind 只用于布局容器，绝不覆盖 `mdui-*` 内部类名，定制只走 `--mdui-*` token 与 `::part()`（参考项目的一致策略）。

2. **custom element 重复注册 → 页面 crash**
   - 走 npm 包就**不要**再引 CDN `mdui.global.js` 或本地 `mdui.global.js`。`cube-3d-text` 曾在 React bundle 与 global.js 同时存在时 crash（`migrations/HTML-MIGRATION-PLAN.md:289`）。

3. **Web Components 不能自闭合**
   - 必须写 `<mdui-button></mdui-button>`。本项目用 `.html` 模板不会踩，但**不要**把 index.html 改成 JSX/TSX（`LAYOUT-HYBRID-PLAN.md:487`）。

4. **canvas 字体链路不能被破坏**
   - `src/canvas.ts:14` 的字体串、`src/utils/loadFont.ts` 的 `document.fonts.load`、`public/fonts/RoGSans/font.css` 三者必须原样保留。
   - **fusion-pixel 只能在 `body` / `button` / `input` / `textarea` / `select` 上声明 `font-family`，绝不写 `* { font-family }`**。canvas 2D 用显式字体串绘制，不看 CSS 继承，所以这条守住了就不会影响 logo 渲染。
   - **必须抢回图标字形**：`.material-symbols-outlined { font-family:'Material Symbols Outlined', sans-serif !important; }`——`button` 上的 `font-family` 会通过继承命中按钮内的图标 span，不抢就会显示成方块/汉字。
   - 已知既有隐患：`public/fonts/GlowSans/` 不存在、`font.css` 引用的 woff2 被 gitignore，`script/` 下三个字体脚本的依赖不在 `package.json` 且路径与现状不符。UI 改造**不解决**这些问题，但不要顺手「清理」导致 canvas 中文回退字体行为变化。

5. **`#loading` 依赖 Tailwind 的 `hidden`**
   - `canvas.ts:37-42` 用 `classList.remove('hidden')`。移除 Tailwind 后必须提供等效 `.hide` 并同步改这两行，否则遮罩永远显示或永远不显示。

6. **fusion-pixel / 图标字体都依赖外部 CDN，必须有兜底**
   - fusion-pixel 的 6 个 woff2 来自 `cdn.jsdmirror.com`，图标字体来自 `gstatic.aby.pub`。任一挂掉时：`font-display: swap` 保证文字立即可见（先系统字体后切换），图标则靠 `icon-font.js` 重试 10 次。
   - 参考项目的图标重试**失败后不显示任何提示**。本项目若要更友好，可在重试耗尽后 `console.warn` 一行，但**不要**阻塞页面或弹窗。
   - `gstatic.aby.pub` 是镜像站，可能不稳定。若本地 HTTPS 测试时图标长期不显示，先确认是不是这个镜像的问题，而不是 MDUI 或 CSS 写错。

### 6.2 中危（会导致功能/交互异常）

6. **输入法 composition 处理（最需要实测）**
   - 现状：原生 `compositionstart` / `compositionend` + `el.setAttribute('composing','')` + `debounce(300)` 绑在 `HTMLInputElement`。
   - 换成 `mdui-text-field` 后，内部 `<input>` 在 shadow DOM 里。可行路径：监听 `mdui-text-field` 元素上的 `compositionstart` / `compositionend`（composition 事件 `composed: true`，理论上能穿透 shadow boundary）+ `input` 事件；或退化为 `textField.shadowRoot.querySelector('input')` 直接绑（**脆弱**，MDUI 升级可能改结构）。
   - 另需确认 `mdui-text-field` 的 `input` 事件 `detail` / `target.value` 是否与原生一致。**这条必须在真实输入法下实测，不能只看代码。**

7. **布尔属性「存在即 true」**
   - 不要写 `disabled="false"` / `open="false"` / `checked="false"`。

8. **`mdui-collapse` 的 `value` 类型**
   - 非手风琴模式下 JS 属性是 `string[]`，**只能通过 JS 属性设置**，写 attribute 无效。本项目只有一个「高级设置」面板，建议用 `accordion` 模式 + `value="advance"` attribute 规避。

9. **`mdui-menu` 的 `value` / `mdui-switch` 的 `checked`**
   - `mdui-menu` 在 `selects="multiple"` 时 `value` 只能设 JS 属性；`selects="single"` 时可用 attribute 设初始值。
   - `mdui-switch` 的 `defaultChecked` 只能设 JS 属性。

10. **icon-only 按钮尺寸**
    - 不锁尺寸会导致顶栏被挤爆、390px 窄屏横向溢出（`base.css:9-11`、`LAYOUT-HYBRID-PLAN.md:277-282`）。必须写 4.4 里那段 CSS。

11. **MDUI 组件属性与 i18n 重绘**
    - 动态切换语言时，`label` / `helper` / `placeholder` / `headline` / `content` 这类组件属性建议**赋 JS 属性**（而非只 `setAttribute`），并实测是否触发重绘；`aria-*` 只能写 attribute。

12. **语言菜单监听 `change` 而非逐项 `click`**
    - `mdui-menu-item` 内部焦点元素会拦截 `click`，必须监听 `mdui-menu` 的 `change`（`cdpack-generator/static/i18n/i18n.js:1070-1075`）。

13. **`mdui-top-app-bar` / `mdui-card` 没有 `::part`**
    - 只有 `--shape-corner`（顶栏还有 `--z-index`）。想调内边距/圆角只能靠宿主元素 class + CSS 变量，不能像 `mdui-button` 那样 `::part(button)`。

14. **语言同步：Cookie 不写 `Domain`、跨端口可读但 `storage` 事件不跨端口**
    - 共享 Cookie `mcnekoLanguage` 必须 `Path=/` 且**不写 `Domain`**，否则同域其它工具读不到。
    - `localStorage` 的 `storage` 事件**不跨端口**（不同 origin），所以 `visibilitychange` + `focus` 重读 Cookie 是必需的兜底，不能省。
    - **跟随切换时只刷新本页，不写 Cookie 不广播**，否则两个标签页会来回弹。
    - `?lang=` 只接受已支持的内部码，不识别时**回退共享 Cookie**而不是浏览器语言；首屏识别后用 `history.replaceState` 把实际语言写回 URL。

15. **`data-font-lang` 是字体切换的唯一开关**
    - i18n 在初始化和切换时都要写 `document.documentElement.dataset.fontLang = code`，否则 fusion-pixel 不会切字形（例如日文会继续用简体字形）。
    - 映射表必须照抄：`ja` → JA；`zh_hant` / `yue` / `lzh` → Hant；`ko` → Hans + `Malgun Gothic`；其余（含 `zh_hans` / `zh_meme` / `lzh_hans` / `en_us` / `ru` / `id` / `de`）→ Hans。

16. **`lzh_hans` 的繁→简转换表需要重新生成**
    - 参考项目的 `simplified.js` 里的 `TRADITIONAL_TO_SIMPLIFIED` 是按 cdpack 词典实际出现的汉字离线生成的。本项目词典若出现表外的繁体字，会原样漏出。
    - 生成方式：用 OpenCC `t2cn` 跑一遍本项目的 `lzh.json`，取所有字符串值，去重后建表；或直接照抄参考项目的表再补差集。

17. **12 种语言的 `zh_meme` / `lzh` 属于创作型语言**
    - 这两种不是普通翻译（梗体中文、文言），需要人工把关，不能机翻。
    - 建议先把 11 份词典的 `zh_hans` / `zh_hant` / `ja` / `ko` / `en_us` / `ru` / `id` / `de` 八种做扎实，再单独处理 `zh_meme` / `yue` / `lzh`。

### 6.3 低危（体验 / 兼容性）

18. **FOUC（自定义元素升级前闪烁）**
    - 参考项目把 `mdui.global.js` 放 `<head>` **同步**加载，保证首次渲染前完成升级（`cube-3d-text/index.html:22`）。
    - Vite 的 `<script type="module">` 默认 defer，MDUI 组件会在 JS 执行后才升级，页面会先闪出未样式的原始标签。
    - 缓解：构建产物里 `mdui.css` 会被 Vite 抽成 `<link rel="stylesheet">` 放 head（样式不闪），但**组件升级**仍会闪。可在 `body` 上加一个 loading class，等 `customElements.whenDefined('mdui-top-app-bar')` 等全部就绪后移除。
    - fusion-pixel 与图标字体都用了 `media="print" onload="this.media='all'"` 非阻塞加载 + `font-display: swap`，会有一次字体切换的视觉跳动，这是参考项目的既有行为。

19. **浏览器下限**
    - 用户规则要求 Chrome 85 / Firefox 79 / Safari 14.1，可选 IE11。
    - **MDUI 2 使用逻辑赋值、可选链、ResizeObserver，IE11 完全不可能支持**；参考项目实测下限是 Chrome 85 / Firefox 79 / Safari 14（`minecraft-skin-pack-creator/AGENTS.md:60`）。需要明确告知用户放弃 IE11。
    - flex `gap` 需要 Safari 14.1+；`3d-totem-generator` 用 `html.no-flex-gap` 做兜底（`mdui-layout.css:218-283`）。

20. **剪贴板复制依赖安全上下文**
    - `canvas.ts:231-243` 用 `ClipboardItem` + `navigator.clipboard.write`，需要 HTTPS（或 localhost）。这也是必须配本地 HTTPS 的直接原因。

21. **`html{zoom:.94}` 的副作用**
    - 参考项目在 `≤720px` 用 `html{zoom:.94}`。它会让 `innerWidth` 与实际布局宽度不一致，验收时要同时看 `scrollWidth` / `clientWidth`。本项目建议**不抄**这条，直接用媒体查询调 padding。

22. **`mdui-snackbar` 与 `canvas` 的 z-index**
    - `mdui-snackbar` 有 `--z-index`；顶栏参考项目用 `z-index:20`。需要确认 snackbar 不被 sticky 顶栏遮住。

23. **canvas 尺寸与响应式**
    - `canvas.ts:167-186` 的 `setWidth()` 会动态改 `canvas.width`（文字变长时扩展画布）。现有 CSS 用 `@media (max-width:900px) { .canvas-wrapper{aspect-ratio:900/250} }` + `min-width:900px` 固定高度。改成 `mdui-card.stage` 后建议统一用 `canvas{max-width:100%;height:auto}`，避免画布被拉伸变形。

### 6.4 本地 HTTPS 测试（用户规则）

- 证书：`D:\mkcert\localhost.pem` / `D:\mkcert\localhost-key.pem`。
- `vite.config.ts` 目前**没有任何 https 配置**，需要新增：
  ```ts
  server: { host: true, https: { cert: readFileSync('D:/mkcert/localhost.pem'), key: readFileSync('D:/mkcert/localhost-key.pem') } }
  ```
- 端口规则：不能用 8443 / 8080 / 8888 / 80 / 443 及附近数字；http 与 https 端口号要接近。候选：`http 9610` / `https 9611`（或 `9710` / `9711`）。
- http→https 跳转必须**按主机名**判断：不能出现 `192.168.10.3:9666` → `https://localhost:9667` 这种跨主机跳转；不支持 https 的客户端保留在 http 不跳转。
- Vite 单进程无法同时监听 http 与 https 并做条件跳转，需要额外起一个 http 重定向服务，或只在开发时跑 https（`navigator.clipboard` 已强制要求 https）。

---

## 7. 决策点状态

| # | 问题 | 状态 | 结论 |
| --- | --- | --- | --- |
| 1 | 主色 | ✅ 已定 | 橙色 `#ff9800`，`setColorScheme('#ff9800')`，与参考项目一致 |
| 2 | 界面字体 | ✅ 已定 | fusion-pixel，按 `html[data-font-lang]` 切区域字形（映射见 4.3） |
| 3 | 图标方案 | ✅ 已定 | 裸 `<span class="material-symbols-outlined">` + Google 字体图标镜像站 `gstatic.aby.pub` + 重试脚本（不用 `mdui-icon`、不用 `@mdui/icons`） |
| 4 | 语言数量 | ✅ 已定 | 12 种，与参考项目完全一致（`zh_hans / zh_meme / zh_hant / yue / lzh / lzh_hans / ja / ko / en_us / ru / id / de`） |
| 5 | 多语言实现 | ✅ 已定 | 移植参考项目 `i18n.js`（自写词典 + `data-i18n*`，弃用 i18next） |
| 6 | 语言 Cookie | ✅ 已定 | 复用 `mcnekoLanguage` + `mcnekoLanguageSync`，同域跨工具互通 |
| 7 | Tailwind 去留 | ✅ 已定 | 彻底移除 Tailwind + daisyUI + PostCSS |
| 8 | 画布默认底色 | ⬜ 待定 | 建议默认透明 + `.stage` 棋盘格底纹（深色页面里纯白底刺眼） |
| 9 | X/Y 偏移控件 | ⬜ 待定 | 建议 `mdui-text-field type="number"`（保持原交互，改动最小） |
| 10 | 桌面端布局 | ⬜ 待定 | 建议两栏 workspace（左预览右设置），对齐参考项目 |
| 11 | 是否顺带修复字体资源缺失 | ⬜ 待定 | 建议单独处理，不混入本次 UI 改造 |
| 12 | 图标重试耗尽后是否提示 | ⬜ 待定 | 参考项目不提示；建议只加一行 `console.warn` |

---

## 8. 建议的实施顺序

1. `npm install`，确认现有工程能 `npm run dev` / `npm run build`（基线）。
2. 配 `vite.config.ts` 的 HTTPS + 端口，用浏览器打开确认 `navigator.clipboard` 可用。
3. 移除 Tailwind/daisyUI/PostCSS/i18next，`npm i mdui`，`main.ts` 引入 `mdui/mdui.css` 与按需组件，`setColorScheme('#ff9800')`。
4. 写 `src/style.css`：fusion-pixel `@font-face` + `[data-font-lang]` 映射 + token 化布局 + 图标字形抢回 + icon-only 尺寸。
5. 写 `src/utils/icon-font.ts`（重试脚本），`index.html` 加两个非阻塞 `<link>`。
6. 重写 `index.html` 骨架（顶栏 / intro / 两栏 workspace / footer），**先不接多语言**，用中文硬编码跑通。
7. 改 `src/canvas.ts` 的事件绑定（`mdui-text-field` / `mdui-switch` / `mdui-button`），**重点实测输入法 composition 与防抖**。
8. 加载遮罩换 `mdui-circular-progress`（同步把 `hidden` 改成 `.hide`），复制提示换 `snackbar`。
9. 写 `src/i18n.ts`（12 语言、优先级链、Cookie 同步、`import.meta.glob` 词典、`data-i18n*` 绑定、`data-font-lang`），写 `src/i18n/simplified.ts`。
10. 建 11 份词典 `src/locales/*.json`（先做 `zh_hans` / `en_us` / `ja` 跑通链路，其余补齐）。
11. 顶栏加语言下拉菜单，监听 `mdui-menu` 的 `change`；补 `loadLocale` / `setLocale`。
12. **跨工具同步实测**：同域下打开参考项目（如 `cdpack-generator`）切换语言，确认本项目跟随；反向同理。
13. 响应式两档验收（`≤1050px`、`≤720px`），检查 `scrollWidth` / `clientWidth` 无横向溢出。
14. 浏览器兼容验收：Chrome 85 / Firefox 79 / Safari 14.1（IE11 明确放弃）。
15. `npm run build`（含 `tsc`）通过，确认产物命名规则未被破坏。

---

## 9. 已定决策与落地规格（速查）

| 项 | 落地值 |
| --- | --- |
| 主题 | `<html lang="zh-CN" class="mdui-theme-dark">`，固定深色，无深浅切换 |
| 主色 | `setColorScheme('#ff9800')` |
| UI 库 | `mdui@^2.1.5`，npm 按需导入，**不引 `mdui.global.js`** |
| 界面字体 | fusion-pixel（`cdn.jsdmirror.com` 6 个 woff2），`--fusion-pixel-font` + `[data-font-lang]` 映射，固定 `font-weight: normal` |
| 图标 | 裸 `<span class="material-symbols-outlined">`，字体来自 `https://gstatic.aby.pub/css2?family=Material+Icons&family=Material+Symbols+Outlined:FILL@0..1&display=swap`，重试 10 次 |
| 图标用字 | `translate` / `download` / `content_copy` / `settings` / `open_in_new` / `expand_more`（裸 span 不带 `--outlined` 后缀） |
| 语言码 | `zh_hans / zh_meme / zh_hant / yue / lzh / lzh_hans / ja / ko / en_us / ru / id / de`（12 种，词典文件 11 个） |
| 共享 Cookie | `mcnekoLanguage`，`Max-Age=31536000; Path=/; SameSite=Lax`（https 时加 `Secure`），**不写 `Domain`** |
| 同步广播 | localStorage `mcnekoLanguageSync` = `<code>:<timestamp>`；兜底 `visibilitychange` + `focus` 重读 Cookie |
| 历史兼容 | 旧 Cookie `wallpaperLanguage` / `achievementLanguage` / `langKeyLanguage` / `skinpackLanguage`；旧 localStorage `language` |
| 语言优先级 | `?lang=` > `mcnekoLanguage` > 旧 Cookie > 旧 localStorage > `navigator.languages`（全不识别 → `en_us`） |
| URL 写回 | 首屏识别后 `history.replaceState` 把实际语言写入 `?lang=` |
| 派生语言 | `lzh_hans` ← `lzh`（`simplified.ts` 繁→简逐字转换，键保持原样） |
| 字体字形映射 | `ja`→JA；`zh_hant`/`yue`/`lzh`→Hant；`ko`→Hans+Malgun Gothic；其余→Hans |
| 语言按钮 | 顶栏右侧 `.topbar-actions` 的 `mdui-dropdown` + `mdui-menu selects="single"`，监听 `change` |
| 布局 | sticky `mdui-top-app-bar` + `main.page`（`.intro` + `.workspace` 两栏 `minmax(0,1fr) 280px`）+ `footer.site-footer`（`|` 分隔） |
| 响应式 | `≤1050px` 右栏 250px；`≤720px` 单列 + 顶栏 56px + icon-only 36px（**不抄 `html{zoom}`**） |
| 反馈 | `snackbar({ message })`、`mdui-circular-progress`（不给 `value`）、`mdui-collapse accordion` |
| 弃用 | Tailwind、daisyUI、PostCSS、autoprefixer、i18next、`@mdui/icons`、`mdui-icon` |
