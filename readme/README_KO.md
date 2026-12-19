# 블루 아카이브 풍 로고 생성기

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | **한국어** | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**온라인 데모**: <https://www.mcneko.com/tools/balogo/>

Canvas와 바닐라 JavaScript로 만든 블루 아카이브 스타일 타이틀 로고 생성기입니다. 왼쪽과 오른쪽 텍스트를 입력하면 로고 이미지가 만들어지며, 투명 배경, 헤일로 위치 미세 조정, PNG 저장/복사, 12개 UI 언어를 지원합니다.

## 기능

- **좌우 텍스트** — 타이틀의 왼쪽과 오른쪽 텍스트를 자유롭게 입력할 수 있으며, 텍스트가 길어지면 캔버스 너비가 자동으로 늘어납니다.
- **블루 아카이브 스타일 구성** — 파란 왼쪽 텍스트, 헤일로, 흰색 테두리의 어두운 오른쪽 텍스트, 십자 문양을 한 캔버스에 그립니다. 투명 모드에서는 자동으로 오려내기 효과도 적용됩니다.
- **투명 배경** — 스위치를 켜면 투명 배경 PNG로 내보낼 수 있습니다.
- **헤일로·십자 오프셋** — 고급 설정에서 가로·세로 위치를 미세 조정할 수 있습니다.
- **저장 및 복사** — 결과를 PNG로 저장하거나 이미지를 클립보드에 바로 복사할 수 있습니다.
- **12개 UI 언어** — 简体中文, 梗体中文, 繁體中文, 粵語, 文言, 简体文言, 日本語, 한국어, English, Русский, Bahasa Indonesia, Deutsch를 지원하며, `?lang=` 매개변수와 mcneko 다른 도구와의 언어 설정 공유를 지원합니다.
- **빌드 불필요** — 저장소 루트가 그대로 완전한 정적 페이지이며 로컬 npm 의존성이 없습니다.

## 사용 방법

1. 브라우저에서 <https://www.mcneko.com/tools/balogo/>를 엽니다.
2. 왼쪽과 오른쪽 텍스트를 입력하면 미리보기가 자동으로 갱신됩니다.
3. 필요하면 "투명 배경"을 켜거나 "고급 설정"을 펼쳐 헤일로/십자 위치를 미세 조정합니다.
4. "저장"을 눌러 PNG를 다운로드하거나 "복사"를 눌러 이미지를 클립보드에 복사합니다.

## 로컬 개발

```powershell
node server.js   # https://localhost:9611 시작 (HTTP http://localhost:9612는 호스트명으로 리디렉션, 로컬 SSL 인증서 필요)
```

로컬 테스트에는 인증서 `D:\mkcert\localhost.pem`과 `D:\mkcert\localhost-key.pem`이 필요합니다. 저장소 루트를 정적 사이트로 바로 서빙하며 빌드는 필요 없습니다. `npm run dev`도 같은 서버를 실행합니다.

## 기술 스택

- HTML5 Canvas 2D + 네이티브 JavaScript ES Module, 빌드 도구 없음
- [MDUI 2](https://www.mdui.org/) (CDN 로드) — Material Design 3 컴포넌트 라이브러리
- 헤일로·십자 PNG 리소스: `static/js/assets/image/`
- 다국어 사전: `static/js/i18n/`

## 사용한 글꼴

- 기본 글꼴: [RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646) (수정된 슬라이스 버전, CDN 제공)
- 폴백 글꼴: [Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans) (미래영흑, CDN 제공)
- 한글 폴백: [Source Han Sans K Bold](https://github.com/adobe-fonts/source-han-sans) (`unicode-range`로 필요할 때만 로드)
- UI 글꼴: Fusion Pixel (CDN 제공)

## 관련 링크

- 원본 저장소: Bluearchive-logo (작성자 nulla) <https://github.com/nulla2011/Bluearchive-logo>

## 라이선스

[MIT License](../LICENSE)로 공개되어 있습니다. 이 프로젝트는 nulla의 [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo)를 기반으로 빌드 없는 정적 프런트엔드, MDUI 2 UI, 다국어 지원으로 개조한 버전입니다.
