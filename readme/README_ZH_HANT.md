# 蔚藍檔案風格 Logo 產生器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | **繁體中文** | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**線上使用**：<https://www.mcneko.com/tools/balogo/>

一個使用 Canvas 與原生 JavaScript 實作的蔚藍檔案風格標題產生器：輸入左右兩段文字即可產生 Logo 圖片，支援透明背景、光環位置微調、儲存／複製 PNG，以及 12 種介面語言。

## 功能特性

- **左右文字** — 自由輸入標題的左右兩段文字，文字變長時畫布會自動加寬。
- **蔚藍檔案風格排版** — 在同一張畫布上繪製藍色左側文字、光環、白色描邊的深色右側文字與十字圖案；透明模式下還會自動鏤空。
- **透明背景** — 開啟開關即可匯出透明背景 PNG。
- **光環與十字偏移** — 在「進階設定」中微調水平與垂直偏移。
- **儲存與複製** — 可將結果儲存為 PNG，或直接複製圖片到剪貼簿。
- **12 種介面語言** — 支援簡體中文、梗體中文、繁體中文、粵語、文言、簡體文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch；支援 `?lang=` 參數，並與 mcneko 其他工具共用語言偏好。
- **零建置** — 儲存庫根目錄即為完整靜態頁面，直接託管即可執行，無本地 npm 相依套件。

## 使用方法

1. 用瀏覽器開啟 <https://www.mcneko.com/tools/balogo/>。
2. 輸入左側與右側文字，預覽會即時更新。
3. 可依需求開啟「透明背景」，或展開「進階設定」微調光環位置。
4. 點擊「儲存」下載 PNG，或點擊「複製」將圖片複製到剪貼簿。

## 本地開發

```powershell
node server.js   # 啟動 https://localhost:9611（HTTP http://localhost:9612 依主機名跳轉，需本地 SSL 憑證）
```

本地測試需要憑證 `D:\mkcert\localhost.pem` 與 `D:\mkcert\localhost-key.pem`；儲存庫根目錄直接作為靜態網站託管，無需建置，`npm run dev` 效果相同。

## 技術棧

- HTML5 Canvas 2D + 原生 JavaScript ES Module，無建置工具
- [MDUI 2](https://www.mdui.org/)（CDN 引入）—— Material Design 3 元件庫
- 光環與十字貼圖位於 `static/js/assets/image/`
- 多語言詞典位於 `static/js/i18n/`

## 使用的字體

- 主要字型：[RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646)（已修改切片版，由 CDN 提供）
- 後備字型：[Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans)（未來螢黑，由 CDN 提供）
- 韓文後備字型：[Source Han Sans K Bold](https://github.com/adobe-fonts/source-han-sans)（依 `unicode-range` 按需載入）
- 介面字型：Fusion Pixel（由 CDN 提供）

## 相關連結

- 原倉庫：Bluearchive-logo（作者 nulla）<https://github.com/nulla2011/Bluearchive-logo>

## 授權條款

本專案基於 [MIT License](../LICENSE) 開源。專案改自 nulla 的 [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo)，並改造為零建置靜態前端、MDUI 2 介面與多語言支援。
