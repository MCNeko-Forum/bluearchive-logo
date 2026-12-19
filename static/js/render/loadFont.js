import settings from '../settings.js';

// 画布名牌的三套字体 CSS 都在 CDN 上（按 unicode-range 切片），统一抓下来改写后注入：
//  - RoGSans / GlowSans 只有 400 一档。canvas 的 ctx.font 只能给整串字体写一个字重，
//    要让韩文回退字体用 900，又不能把这两个主字体合成假粗体（Chromium 90 还没有
//    font-synthesis 可关），所以把它们的 font-weight 放宽成 1 1000：请求 900 时直接
//    命中真实字形，不触发合成。
//  - Source Han Sans VF（ZeoSeven）声明的是 250~900 可变字重、族名 Noto Sans CJK。
//    改名 SourceHanSansK-Heavy 并把字重钉死 900，同时去掉 local()，
//    免得本机装了同名静态字体把可变字重顶掉。
const FONT_CSS_URLS = [
  'https://cdn.jsdmirror.com/gh/CeriseBouquet/static@master/fonts/RoGSans_sliced/font.css',
  'https://cdn.jsdmirror.com/gh/CeriseBouquet/static@master/fonts/GlowSans/font.css',
  'https://fontsapi.zeoseven.com/69/main/result.css',
];

const rewriteCss = (url, css) => {
  // 内联 <style> 里的 url("./xxx.woff2") 会按页面地址解析，这里补成绝对地址
  const base = url.slice(0, url.lastIndexOf('/') + 1);
  css = css.replaceAll("url('./", `url('${base}`).replaceAll('url("./', `url("${base}`);
  if (!url.includes('fontsapi.zeoseven.com')) {
    return css.replaceAll('font-weight: normal', 'font-weight: 1 1000');
  }
  return css
    .replaceAll('font-family:"Noto Sans CJK"', 'font-family:"SourceHanSansK-Heavy"')
    .replaceAll('font-weight:250 900', 'font-weight:900')
    .replaceAll('src:local("Noto Sans CJK"),', 'src:');
};

/** @type {Promise<void> | null} */
let fontCss = null;

const loadFontCss = () => {
  if (!fontCss) {
    fontCss = Promise.all(
      FONT_CSS_URLS.map(async (url) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url} → HTTP ${response.status}`);
        const style = document.createElement('style');
        style.textContent = rewriteCss(url, await response.text());
        document.head.append(style);
      })
    ).then(
      () => undefined,
      (error) => {
        fontCss = null; // 失败不缓存，下次重绘再试
        throw error;
      }
    );
  }
  return fontCss;
};

/**
 * @param {string} [content]
 */
export default async (content = 'A') => {
  // 画布名牌字体来自 CDN，文件缺失时 document.fonts.load 会 reject；
  // 这里吞掉错误，让 canvas 继续用系统字体绘制，而不是卡在 loading 状态。
  try {
    await loadFontCss();
    await document.fonts.load(
      `900 ${settings.fontSize}px RoGSanSrfStd-Bd, GlowSansSC-Normal-Heavy_diff, SourceHanSansK-Heavy`,
      content
    );
  } catch (error) {
    console.warn('Logo font is unavailable, falling back to system fonts.', error);
  }
};
