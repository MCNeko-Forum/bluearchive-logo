# 蔚蓝档案风格 Logo 生成器

[English](../README.md) | **简体中文** | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**在线使用**：<https://www.mcneko.com/tools/balogo/>

一个使用 Canvas 与原生 JavaScript 实现的蔚蓝档案风格标题生成器：输入左右两段文字即可生成 Logo 图片，支持透明背景、光环位置微调、保存/复制 PNG，以及 12 种界面语言。

## 功能特性

- **左右文字** — 自由输入标题的左右两段文字，文字变长时画布会自动加宽。
- **蔚蓝档案风格排版** — 在同一张画布上绘制蓝色左侧文字、光环、白色描边的深色右侧文字与十字图案；透明模式下还会自动镂空。
- **透明背景** — 打开开关即可导出透明背景 PNG。
- **光环与十字偏移** — 在「高级设置」中微调水平与垂直偏移。
- **保存与复制** — 支持将结果保存为 PNG，或直接复制图片到剪贴板。
- **12 种界面语言** — 支持简体中文、梗体中文、繁體中文、粵語、文言、简体文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch；支持 `?lang=` 参数，并与 mcneko 其他工具共享语言偏好。
- **零构建** — 仓库根目录就是完整静态页面，直接托管即可运行，无本地 npm 依赖。

## 使用方法

1. 用浏览器打开 <https://www.mcneko.com/tools/balogo/>。
2. 输入左侧与右侧文字，预览会实时更新。
3. 可按需打开「透明背景」，或展开「高级设置」微调光环位置。
4. 点击「保存」下载 PNG，或点击「复制」把图片复制到剪贴板。

## 本地开发

```powershell
node server.js   # 启动 https://localhost:9611（HTTP http://localhost:9612 按主机名跳转，需本地 SSL 证书）
```

本地测试需要证书 `D:\mkcert\localhost.pem` 与 `D:\mkcert\localhost-key.pem`；仓库根目录直接作为静态站点托管，无需构建，`npm run dev` 效果相同。

## 技术栈

- HTML5 Canvas 2D + 原生 JavaScript ES Module，无构建工具
- [MDUI 2](https://www.mdui.org/)（CDN 引入）—— Material Design 3 组件库
- 光环与十字贴图位于 `static/js/assets/image/`
- 多语言词典位于 `static/js/i18n/`

## 使用的字体

- 主要字体：[RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646)（已修改切片版，由 CDN 提供）
- 后备字体：[Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans)（未来荧黑，由 CDN 提供）
- 韩文后备字体：[Source Han Sans K Bold](https://github.com/adobe-fonts/source-han-sans)（按 `unicode-range` 按需加载）
- 界面字体：Fusion Pixel（由 CDN 提供）

## 相关链接

- 原仓库：Bluearchive-logo（作者 nulla）<https://github.com/nulla2011/Bluearchive-logo>

## 许可证

本项目基于 [MIT License](../LICENSE) 开源。项目改自 nulla 的 [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo)，并改造为零构建静态前端、MDUI 2 界面与多语言支持。
