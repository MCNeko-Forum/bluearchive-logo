# 蔚蓝档案风 Logo 生成器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | **梗体中文** | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**在线使用**：<https://www.mcneko.com/tools/balogo/>

用 Canvas 和原生 JavaScript 搓出来的蔚蓝档案风标题生成器：往左右各塞点字就能出图，透明背景、光环位置微调、存图/抄图，还有 12 种界面语言。

## 功能特性

- **左右两坨字** — 标题左右两段文字随便改，字多了画布会自动变宽。
- **蔚蓝档案味排版** — 同一张画布上画蓝色左字、光环、白边深色右字和十字；开透明背景还会自动抠出镂空。
- **透明背景** — 开关一开，导出的就是透明底 PNG。
- **光环与十字挪位置** — 在「高级（其实一点也不高级）设置」里左右上下微调。
- **存图和抄图** — 能保存 PNG，也能直接把图片复制到剪贴板。
- **12 种界面语言** — 简体中文、梗体中文、繁體中文、粵語、文言、简体文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch；支持 `?lang=` 参数，还能和 mcneko 其他工具共享语言偏好。
- **零构建** — 仓库根目录就是完整静态页面，不用打包、不用装本地 npm 依赖。

## 使用方法

1. 用浏览器打开 <https://www.mcneko.com/tools/balogo/>。
2. 在左边和右边各输入文字，预览会实时更新。
3. 想透明底就打开「把背景抠掉」，想调光环位置就展开「高级（其实一点也不高级）设置」。
4. 点「存下来」下载 PNG，或者点「抄走」把图片复制到剪贴板。

## 本地开发

```powershell
node server.js   # 启动 https://localhost:9611（HTTP http://localhost:9612 按主机名跳转，得有本地 SSL 证书）
```

本地测试得有证书 `D:\mkcert\localhost.pem` 和 `D:\mkcert\localhost-key.pem`；仓库根目录直接当静态站点托管，不用构建，`npm run dev` 跑的也是同一个服务。

## 技术栈

- HTML5 Canvas 2D + 原生 JavaScript ES Module，没有构建工具
- [MDUI 2](https://www.mdui.org/)（CDN 引入）—— Material Design 3 组件库
- 光环和十字贴图在 `static/js/assets/image/`
- 多语言词典在 `static/js/i18n/`

## 用到的字体

- 主力字体：[RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646)（改过的切片版，由 CDN 提供）
- 替补字体：[Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans)（未来荧黑，由 CDN 提供）
- 韩文替补字体：[Source Han Sans K Bold](https://github.com/adobe-fonts/source-han-sans)（按 `unicode-range` 按需加载）
- 界面字体：Fusion Pixel（由 CDN 提供）

## 相关链接

- 原仓库：Bluearchive-logo（作者 nulla）<https://github.com/nulla2011/Bluearchive-logo>

## 许可证

本项目基于 [MIT License](../LICENSE) 开源。项目改自 nulla 的 [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo)，整成了零构建静态前端、MDUI 2 界面和多语言支持。
