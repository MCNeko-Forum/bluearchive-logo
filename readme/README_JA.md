# ブルーアーカイブ風ロゴジェネレーター

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | **日本語** | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**オンラインデモ**：<https://www.mcneko.com/tools/balogo/>

Canvas と Vanilla JavaScript で作られた、ブルーアーカイブ風のタイトルロゴジェネレーターです。左右のテキストを入力するだけでロゴ画像を生成でき、透明背景、ヘイロー位置の微調整、PNG の保存・コピー、12 言語の UI に対応しています。

## 機能

- **左右のテキスト** — タイトルの左右を自由に編集可能。文字が長くなるとキャンバスの幅が自動で広がります。
- **ブルーアーカイブ風の構成** — 青い左テキスト、ヘイロー、白フチの暗色右テキスト、十字マークを 1 枚のキャンバスに描画。透明モードでは自動的に切り抜きも行われます。
- **透明背景** — スイッチをオンにすると背景が透明な PNG を書き出せます。
- **ヘイローと十字のオフセット** — 「詳細設定」で水平・垂直位置を微調整できます。
- **保存とコピー** — 結果を PNG として保存したり、画像をクリップボードに直接コピーしたりできます。
- **12 言語の UI** — 简体中文、梗体中文、繁體中文、粵語、文言、简体文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch に対応。`?lang=` パラメータと、mcneko の他ツールとの言語設定共有にも対応しています。
- **ビルド不要** — リポジトリのルートがそのまま完全な静的ページで、ローカル npm 依存も不要です。

## 使い方

1. ブラウザで <https://www.mcneko.com/tools/balogo/> を開きます。
2. 左右のテキストを入力すると、プレビューが自動で更新されます。
3. 必要に応じて「背景を透明にする」をオンにし、「詳細設定」を展開してヘイローの位置を微調整します。
4. 「保存」で PNG をダウンロードするか、「コピー」で画像をクリップボードにコピーします。

## ローカル開発

```powershell
node server.js   # https://localhost:9611 を起動（HTTP http://localhost:9612 はホスト名でリダイレクト、ローカル SSL 証明書が必要）
```

ローカルテストには証明書 `D:\mkcert\localhost.pem` と `D:\mkcert\localhost-key.pem` が必要です。リポジトリのルートをそのまま静的サイトとして配信し、ビルドは不要です。`npm run dev` でも同じサーバーが起動します。

## 技術スタック

- HTML5 Canvas 2D + ネイティブ JavaScript ES Module、ビルドツールなし
- [MDUI 2](https://www.mdui.org/)（CDN から読み込み）— Material Design 3 コンポーネント
- ヘイローと十字の PNG 素材は `static/js/assets/image/`
- 多言語辞書は `static/js/i18n/`

## 使用フォント

- メインフォント：[RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646)（改変スライス版、CDN から配信）
- フォールバックフォント：[Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans)（未来蛍黒、CDN から配信）
- ハングル用フォールバック：[Source Han Sans K Bold](https://github.com/adobe-fonts/source-han-sans)（`unicode-range` で必要なときだけ読み込み）
- UI フォント：Fusion Pixel（CDN から配信）

## 関連リンク

- 元リポジトリ：Bluearchive-logo（作者 nulla）<https://github.com/nulla2011/Bluearchive-logo>

## ライセンス

[MIT License](../LICENSE) で公開されています。本プロジェクトは nulla の [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo) をベースに、ビルド不要の静的フロントエンド、MDUI 2 の UI、多言語対応へと改修したものです。
