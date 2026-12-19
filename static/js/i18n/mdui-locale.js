// mdui 组件自身的语言包（确认/取消按钮、输入框校验提示等）跟随界面语言切换。
// en-us 是 mdui 的源语言，没有语言包文件：必须返回空对象，否则会 404。
const MDUI_CDN = 'https://cdn.jsdmirror.com/npm/mdui@2.1.5/locales';
/** @type {Record<string, () => Promise<unknown>>} */
const mduiLocaleLoaders = {
  'zh-cn': () => import(`${MDUI_CDN}/zh-cn.js`),
  'zh-tw': () => import(`${MDUI_CDN}/zh-tw.js`),
  'zh-hk': () => import(`${MDUI_CDN}/zh-hk.js`),
  'ja-jp': () => import(`${MDUI_CDN}/ja-jp.js`),
  'ko-kr': () => import(`${MDUI_CDN}/ko-kr.js`),
  'ru-ru': () => import(`${MDUI_CDN}/ru-ru.js`),
  'id-id': () => import(`${MDUI_CDN}/id-id.js`),
  'de-de': () => import(`${MDUI_CDN}/de-de.js`),
};
mdui.loadLocale((locale) =>
  mduiLocaleLoaders[locale] ? mduiLocaleLoaders[locale]() : Promise.resolve({})
);
