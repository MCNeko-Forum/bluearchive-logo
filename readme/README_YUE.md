# 蔚藍檔案風格 Logo 生成器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | **粵語** | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**線上使用**：<https://www.mcneko.com/tools/balogo/>

一個用 Canvas 同原生 JavaScript 寫嘅蔚藍檔案風格標題生成器：輸入左右兩段字就整到 Logo 圖片，支援透明背景、光環位置微調、儲存／複製 PNG，同埋 12 種介面語言。

## 功能特色

- **左右文字** — 標題左右兩段字可以自由輸入，字多咗畫布會自動變闊。
- **蔚藍檔案風格排版** — 喺同一張畫布畫藍色左字、光環、白邊深色右字同十字圖案；開咗透明模式仲會自動鏤空。
- **透明背景** — 開咗開關就可以匯出透明底 PNG。
- **光環同十字偏移** — 喺「進階設定」入面微調水平同垂直偏移。
- **儲存同複製** — 可以將結果儲存做 PNG，或者直接複製張圖去剪貼簿。
- **12 種介面語言** — 支援简体中文、梗体中文、繁體中文、粵語、文言、简体文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch；支援 `?lang=` 參數，仲會同 mcneko 其他工具共用語言偏好。
- **零構建** — 儲存庫根目錄就係完整靜態頁面，直接託管就跑到，冇本地 npm 依賴。

## 使用方法

1. 用瀏覽器打開 <https://www.mcneko.com/tools/balogo/>。
2. 輸入左邊同右邊文字，預覽會即時更新。
3. 有需要就開「透明背景」，或者展開「進階設定」微調光環位置。
4. 撳「儲存」下載 PNG，或者撳「複製」將張圖複製去剪貼簿。

## 本地開發

```powershell
node server.js   # 啟動 https://localhost:9611（HTTP http://localhost:9612 按主機名跳轉，要有本地 SSL 證書）
```

本地測試要有證書 `D:\mkcert\localhost.pem` 同 `D:\mkcert\localhost-key.pem`；儲存庫根目錄直接當靜態網站託管，唔使構建，`npm run dev` 效果一樣。

## 技術棧

- HTML5 Canvas 2D + 原生 JavaScript ES Module，冇構建工具
- [MDUI 2](https://www.mdui.org/)（CDN 引入）—— Material Design 3 組件庫
- 光環同十字貼圖喺 `static/js/assets/image/`
- 多語言詞典喺 `static/js/i18n/`

## 用嘅字體

- 主要字型：[RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646)（改過嘅切片版，由 CDN 提供）
- 後備字型：[Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans)（未來螢黑，由 CDN 提供）
- 韓文後備字型：[Source Han Sans K Bold](https://github.com/adobe-fonts/source-han-sans)（按 `unicode-range` 按需要載入）
- 介面字型：Fusion Pixel（由 CDN 提供）

## 相關連結

- 原倉庫：Bluearchive-logo（作者 nulla）<https://github.com/nulla2011/Bluearchive-logo>

## 授權條款

呢個專案基於 [MIT License](../LICENSE) 開源。專案改自 nulla 嘅 [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo)，再改造成零構建靜態前端、MDUI 2 介面同多語言支援。
