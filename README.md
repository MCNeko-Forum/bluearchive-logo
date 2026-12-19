# BlueArchive-style Logo Generator

**English** | [简体中文](readme/README_ZH_HANS.md) | [梗体中文](readme/README_ZH_MEME.md) | [繁體中文](readme/README_ZH_HANT.md) | [粵語](readme/README_YUE.md) | [日本語](readme/README_JA.md) | [한국어](readme/README_KO.md) | [Русский](readme/README_RU.md) | [Bahasa Indonesia](readme/README_ID.md) | [Deutsch](readme/README_DE.md)

**Online demo**: <https://www.mcneko.com/tools/balogo/>

A Blue Archive style title logo generator built with Canvas and vanilla JavaScript. Enter text for the left and right sides to generate a logo image, with transparent backgrounds, halo position adjustment, PNG saving/copying, and 12 interface languages.

## Features

- **Left and right text** — Customize both parts of the title; the canvas expands automatically for longer text.
- **Blue Archive style composition** — Renders the blue left text, halo, white-outlined dark right text, and cross emblem in one canvas; transparent mode also cuts out a hollow shape.
- **Transparent background** — Toggle it on to export a transparent PNG.
- **Halo & cross offset** — Fine-tune the horizontal and vertical position in Advanced settings.
- **Save & copy** — Download the result as a PNG or copy it directly to the clipboard.
- **12 interface languages** — Simplified Chinese, Meme Chinese, Traditional Chinese, Cantonese, Literary Chinese, Simplified Literary Chinese, Japanese, Korean, English, Russian, Indonesian, and German; supports `?lang=` and shares the language preference with other mcneko tools.
- **Zero build** — Static HTML/CSS/JS served directly from the repository root, with no local npm dependencies.

## Usage

1. Open <https://www.mcneko.com/tools/balogo/> in a browser.
2. Enter the left and right text; the preview updates automatically.
3. Optionally enable "Transparent background" or expand "Advanced settings" to adjust the halo/cross offset.
4. Click "Save" to download the PNG, or "Copy" to copy the image to the clipboard.

## Local Development

```powershell
node server.js   # Starts https://localhost:9611 (HTTP http://localhost:9612 redirects by hostname; requires local SSL certificates)
```

Local testing requires the certificates `D:\mkcert\localhost.pem` and `D:\mkcert\localhost-key.pem`. The repository root is served directly and no build step is needed; `npm run dev` runs the same server.

## Tech Stack

- HTML5 Canvas 2D + native JavaScript ES Modules, no build tooling
- [MDUI 2](https://www.mdui.org/) via CDN for the Material Design 3 interface
- Halo and cross PNG assets in `static/js/assets/image/`
- Interface dictionaries in `static/js/i18n/`

## Fonts

- Main font: [RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646) (modified sliced version served from CDN)
- Fallback font: [Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans) (served from CDN)
- Korean fallback: [Source Han Sans VF](https://github.com/adobe-fonts/source-han-sans) via ZeoSeven (variable, weight 900, sliced CSS loaded on demand)
- Interface font: Fusion Pixel (served from CDN)

## Related Links

- Original repository: Bluearchive-logo (by nulla) <https://github.com/nulla2011/Bluearchive-logo>

## License

Licensed under the [MIT License](./LICENSE). Based on [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo) by nulla, this fork has been reworked with a zero-build static front end, an MDUI 2 interface, and multilingual support.
