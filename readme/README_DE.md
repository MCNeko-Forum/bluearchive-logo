# Blue-Archive-Logo-Generator

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | **Deutsch**

**Online-Demo**: <https://www.mcneko.com/tools/balogo/>

Ein Logo-Generator für Titel im Blue-Archive-Stil auf Basis von Canvas und Vanilla JavaScript. Gib links und rechts Text ein, um ein Logo-Bild zu erzeugen; unterstützt werden transparenter Hintergrund, Feinabstimmung der Heiligenschein-Position, Speichern/Kopieren von PNGs und 12 Oberflächensprachen.

## Funktionen

- **Linker und rechter Text** — Beide Teile des Titels lassen sich frei eingeben; bei längerem Text verbreitert sich die Zeichenfläche automatisch.
- **Komposition im Blue-Archive-Stil** — Zeichnet blauen linken Text, Heiligenschein, dunklen rechten Text mit weißer Kontur und das Kreuzsymbol auf eine Zeichenfläche; im Transparenzmodus wird zusätzlich eine Aussparung ausgeschnitten.
- **Transparenter Hintergrund** — Schalter aktivieren, um ein PNG mit transparentem Hintergrund zu exportieren.
- **Versatz von Heiligenschein und Kreuz** — Horizontalen und vertikalen Versatz in den erweiterten Einstellungen feinjustieren.
- **Speichern und kopieren** — Das Ergebnis als PNG herunterladen oder das Bild direkt in die Zwischenablage kopieren.
- **12 Oberflächensprachen** — Vereinfachtes Chinesisch, Meme-Chinesisch, Traditionelles Chinesisch, Kantonesisch, klassisches Chinesisch, vereinfachtes klassisches Chinesisch, Japanisch, Koreanisch, Englisch, Russisch, Indonesisch und Deutsch; unterstützt `?lang=` und teilt die Sprachwahl mit anderen mcneko-Werkzeugen.
- **Kein Build nötig** — Das Repository-Stammverzeichnis ist bereits die vollständige statische Seite; lokale npm-Abhängigkeiten gibt es nicht.

## Verwendung

1. Öffne <https://www.mcneko.com/tools/balogo/> im Browser.
2. Gib links und rechts Text ein; die Vorschau wird automatisch aktualisiert.
3. Aktiviere bei Bedarf „Transparenter Hintergrund“ oder klappe „Erweiterte Einstellungen“ auf, um die Heiligenschein-Position anzupassen.
4. Klicke auf „Speichern“, um das PNG herunterzuladen, oder auf „Kopieren“, um das Bild in die Zwischenablage zu kopieren.

## Lokale Entwicklung

```powershell
node server.js   # Startet https://localhost:9611 (HTTP http://localhost:9612 leitet anhand des Hostnamens um; lokale SSL-Zertifikate erforderlich)
```

Für lokale Tests werden die Zertifikate `D:\mkcert\localhost.pem` und `D:\mkcert\localhost-key.pem` benötigt. Das Repository-Stammverzeichnis wird direkt als statische Website ausgeliefert, ein Build ist nicht nötig; `npm run dev` startet denselben Server.

## Technik

- HTML5 Canvas 2D + native JavaScript-ES-Module, keine Build-Werkzeuge
- [MDUI 2](https://www.mdui.org/) (per CDN) — Material-Design-3-Komponentenbibliothek
- Heiligenschein- und Kreuz-PNGs in `static/js/assets/image/`
- Oberflächenwörterbücher in `static/js/i18n/`

## Verwendete Schriftarten

- Hauptschriftart: [RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646) (modifizierte, geslicte Version, per CDN bereitgestellt)
- Ersatzschriftart: [Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans) (Wêlai Glow Sans, per CDN bereitgestellt)
- Koreanische Ersatzschriftart: [Source Han Sans K Bold](https://github.com/adobe-fonts/source-han-sans) (bei Bedarf per `unicode-range` geladen)
- Oberflächenschriftart: Fusion Pixel (per CDN)

## Verwandte Links

- Original-Repository: Bluearchive-logo (von nulla) <https://github.com/nulla2011/Bluearchive-logo>

## Lizenz

Dieses Projekt steht unter der [MIT License](../LICENSE). Es basiert auf [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo) von nulla und wurde zu einem buildfreien statischen Frontend mit MDUI-2-Oberfläche und Mehrsprachigkeit umgebaut.
