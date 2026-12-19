// 界面语言词典与翻译绑定：词典按需 fetch、t() 回退链、data-i18n* 属性绑定、
// 语言记录的读写与跨标签页同步。下拉菜单与初始化流程见 language/language.js。

import { convertDictionary } from './simplified.js';

// 界面语言清单与同域其它工具保持一致，语言代码同时作为词典文件名和共享记录的值。
export const LANGUAGE_CODES = /** @type {const} */ ([
  'zh_hans',
  'zh_meme',
  'zh_hant',
  'yue',
  'lzh',
  'lzh_hans',
  'ja',
  'ko',
  'en_us',
  'ru',
  'id',
  'de',
]);

/** @typedef {(typeof LANGUAGE_CODES)[number]} LanguageCode */
/** @typedef {Record<string, any>} Dictionary */

/** @type {Record<LanguageCode, string>} */
export const LANGUAGE_LABELS = {
  zh_hans: '简体中文',
  zh_meme: '梗体中文',
  zh_hant: '繁體中文',
  yue: '粵語',
  lzh: '文言',
  lzh_hans: '简体文言',
  ja: '日本語',
  ko: '한국어',
  en_us: 'English (US)',
  ru: 'Русский',
  id: 'Bahasa Indonesia',
  de: 'Deutsch',
};

// 各语言对应的页面 locale，用于更新 <html lang>
/** @type {Record<LanguageCode, string>} */
const LANGUAGE_LOCALES = {
  zh_hans: 'zh-CN',
  zh_meme: 'zh-CN',
  zh_hant: 'zh-TW',
  yue: 'yue-Hant-HK',
  lzh: 'lzh-Hant',
  lzh_hans: 'lzh-Hans',
  ja: 'ja-JP',
  ko: 'ko-KR',
  en_us: 'en-US',
  ru: 'ru-RU',
  id: 'id-ID',
  de: 'de-DE',
};

// mdui 组件自身的语言包：只映射到 mdui 实际提供的 locale（en_us 走 mdui 的源语言 en-us）
/** @type {Record<LanguageCode, string>} */
export const MDUI_LOCALES = {
  zh_hans: 'zh-cn',
  zh_meme: 'zh-cn',
  zh_hant: 'zh-tw',
  yue: 'zh-hk',
  lzh: 'zh-tw',
  lzh_hans: 'zh-cn',
  ja: 'ja-jp',
  ko: 'ko-kr',
  en_us: 'en-us',
  ru: 'ru-ru',
  id: 'id-id',
  de: 'de-de',
};

// 简体文言不单独维护词典：加载时把 lzh.json 逐字转换为简体
/** @type {Partial<Record<LanguageCode, LanguageCode>>} */
const derivedLanguages = { lzh_hans: 'lzh' };

/** @param {string} code */
export const isLanguage = (code) => LANGUAGE_CODES.includes(/** @type {LanguageCode} */ (code));

// ---- 与同域名其它工具共享语言记录 ----
// 统一使用 mcnekoLanguage，Path=/ 且不写 Domain：同一主机下所有路径和端口都能读取。
const LANGUAGE_COOKIE = 'mcnekoLanguage';
const LANGUAGE_COOKIE_SECONDS = 60 * 60 * 24 * 365;
// 兼容各工具历史语言 Cookie，命中后提升为共享记录
const LEGACY_LANGUAGE_COOKIES = [
  'wallpaperLanguage',
  'achievementLanguage',
  'langKeyLanguage',
  'skinpackLanguage',
];
// 借 localStorage 的 storage 事件广播给同源其它标签页
const LANGUAGE_SYNC_KEY = 'mcnekoLanguageSync';
// 旧版本 localStorage.language 使用的语言代码
/** @type {Record<string, LanguageCode>} */
const LEGACY_LANGUAGE_CODES = {
  zh_CN: 'zh_hans',
  zh_TW: 'zh_hant',
  en_US: 'en_us',
  ja_JP: 'ja',
  ko_KR: 'ko',
  ru_RU: 'ru',
  id_ID: 'id',
};

/** @type {Map<LanguageCode, Dictionary>} */
const dictionaries = new Map();
/** @type {LanguageCode} */
let currentLang = 'zh_hans';
/** @type {Dictionary} */
let langData = {};
/** @type {Dictionary} */
let baseLangData = {};
let loadToken = 0;
// 已应用到页面的共享语言，用于判断是否需要跟随其它标签页
let appliedLanguageBaseline = '';
/** @type {(code: LanguageCode) => void} */
let applyMduiLocale = () => {};

/**
 * @param {string} name
 * @returns {string}
 */
const readCookie = (name) => {
  try {
    const part = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
    return part ? decodeURIComponent(part.slice(name.length + 1)) : '';
  } catch {
    return '';
  }
};

/**
 * 只读取共享记录，不在读取时写入
 * @returns {{ code: LanguageCode | ''; legacy: string }}
 */
export const readSharedLanguage = () => {
  const shared = readCookie(LANGUAGE_COOKIE);
  if (isLanguage(shared)) return { code: /** @type {LanguageCode} */ (shared), legacy: '' };
  for (const name of LEGACY_LANGUAGE_COOKIES) {
    const code = readCookie(name);
    if (isLanguage(code)) return { code: /** @type {LanguageCode} */ (code), legacy: name };
  }
  return { code: '', legacy: '' };
};

/** @returns {LanguageCode | ''} */
export const readLegacyLocalLanguage = () => {
  try {
    const code = localStorage.getItem('language');
    if (!code) return '';
    return isLanguage(code) ? /** @type {LanguageCode} */ (code) : LEGACY_LANGUAGE_CODES[code] ?? '';
  } catch {
    return '';
  }
};

/**
 * 手动切换或迁移历史记录时才写入共享记录，并广播给同源其它标签页
 * @param {LanguageCode} code
 */
export const saveLanguageCookie = (code) => {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  try {
    document.cookie = `${LANGUAGE_COOKIE}=${encodeURIComponent(code)}; Max-Age=${LANGUAGE_COOKIE_SECONDS}; Path=/; SameSite=Lax${secure}`;
    localStorage.setItem(LANGUAGE_SYNC_KEY, `${code}:${Date.now()}`);
    localStorage.setItem('language', code);
  } catch (error) {
    console.error('Error saving language:', error);
  }
  appliedLanguageBaseline = code;
};

/**
 * 跟随其它标签页/工具的切换：只刷新本页，不再写 Cookie 或广播，避免来回弹
 * @param {(code: LanguageCode) => Promise<boolean>} apply
 */
export const watchSharedLanguage = (apply) => {
  /** @param {string} code */
  const follow = (code) => {
    if (!isLanguage(code)) return;
    const lang = /** @type {LanguageCode} */ (code);
    if (lang === currentLang) {
      appliedLanguageBaseline = lang;
      return;
    }
    apply(lang)
      .then((applied) => {
        if (applied) appliedLanguageBaseline = lang;
      })
      .catch(() => {});
  };
  window.addEventListener('storage', (event) => {
    if (event.key === LANGUAGE_SYNC_KEY && event.newValue) {
      follow(String(event.newValue).split(':')[0]);
    }
  });
  // Cookie 没有变更事件，页面重新可见/获焦时重读兜底（跨端口也能同步）
  const recheck = () => {
    const shared = readSharedLanguage();
    if (shared.code && shared.code !== appliedLanguageBaseline) {
      follow(shared.code);
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) recheck();
  });
  window.addEventListener('focus', recheck);
};

/**
 * 地址栏 ?lang= 直接指定界面语言：优先于共享记录和浏览器语言
 * @param {string} search
 * @returns {LanguageCode | ''}
 */
export const languageFromURL = (search) => {
  try {
    const value = new URLSearchParams(search).get('lang');
    const code = value ? value.trim().toLowerCase() : '';
    return isLanguage(code) ? /** @type {LanguageCode} */ (code) : '';
  } catch {
    return '';
  }
};

/**
 * 把当前语言写回地址栏 ?lang=，保留其它参数与锚点
 * @param {LanguageCode} code
 */
const syncLanguageParam = (code) => {
  try {
    const url = new URL(location.href);
    if (url.searchParams.get('lang') === code) return;
    url.searchParams.set('lang', code);
    history.replaceState(history.state, '', url);
  } catch {
    // 地址栏不可写时忽略
  }
};

/**
 * 按浏览器语言列表匹配，识别不了时使用英语
 * @param {readonly string[]} tags
 * @returns {LanguageCode}
 */
const matchLanguage = (tags) => {
  for (const tag of tags) {
    const parts = String(tag).toLowerCase().split('-').filter(Boolean);
    const languageTag = parts[0];
    const rest = parts.slice(1);
    if (languageTag === 'yue' || (languageTag === 'zh' && rest.includes('yue'))) return 'yue';
    if (languageTag === 'zh' && rest.includes('meme')) return 'zh_meme';
    if (languageTag === 'ja') return 'ja';
    if (languageTag === 'ko') return 'ko';
    if (languageTag === 'en') return 'en_us';
    if (languageTag === 'ru') return 'ru';
    if (languageTag === 'de') return 'de';
    if (languageTag === 'id' || languageTag === 'in') return 'id';
    if (languageTag === 'zh') {
      return rest.includes('hant') || rest.some((part) => ['tw', 'hk', 'mo'].includes(part))
        ? 'zh_hant'
        : 'zh_hans';
    }
  }
  return 'en_us';
};

/** @returns {LanguageCode} */
export const detectSystemLanguage = () => {
  const languages =
    navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ''];
  return matchLanguage(languages);
};

/**
 * 词典文件与本模块同目录：用 import.meta.url 定位，部署到子目录时也不会 404。
 * @param {URL} url
 * @param {LanguageCode} code
 * @returns {Promise<Dictionary>}
 */
async function loadDictionaryFile(url, code) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Missing dictionary: ${code}`);
  return response.json();
}

/**
 * @param {LanguageCode} code
 * @returns {Promise<Dictionary>}
 */
export const loadDictionary = async (code) => {
  const cached = dictionaries.get(code);
  if (cached) return cached;
  const source = derivedLanguages[code] ?? code;
  const raw = await loadDictionaryFile(new URL(`./${source}.json`, import.meta.url), source);
  const data = derivedLanguages[code] ? convertDictionary(raw) : raw;
  dictionaries.set(code, data);
  return data;
};

/**
 * @param {Dictionary} data
 * @param {string} key
 */
const lookup = (data, key) => {
  let result = data;
  for (const part of key.split('.')) {
    if (!result || typeof result !== 'object') return undefined;
    result = result[part];
  }
  return result;
};

/**
 * 当前词典 → 简体中文基础词典 → 调用方默认值，永不抛错
 * @param {string} key
 * @param {string} [defaultValue]
 * @param {Record<string, string>} [params]
 * @returns {string}
 */
export const t = (key, defaultValue = '', params) => {
  const raw = lookup(langData, key);
  const base = typeof raw === 'string' ? raw : lookup(baseLangData, key);
  const value = typeof base === 'string' ? base : defaultValue;
  if (!params) return value;
  return value.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
};

/** @returns {LanguageCode} */
export const getLanguage = () => currentLang;

// 语言切换后通知外部（如画布默认文字）。监听器在每次语言应用成功时调用。
/** @type {Set<(code: LanguageCode) => void>} */
const languageListeners = new Set();

/**
 * @param {(code: LanguageCode) => void} listener
 * @returns {() => void}
 */
export const onLanguageChange = (listener) => {
  languageListeners.add(listener);
  return () => languageListeners.delete(listener);
};

/**
 * 语言按钮的提示文案：中日韩用全角冒号，其它语言用半角冒号 + 空格
 * @param {LanguageCode} code
 */
export const languageHint = (code) => {
  const label = t('language', '语言');
  const name = LANGUAGE_LABELS[code];
  const cjk = /[\u3000-\u303f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(label);
  // 梗体中文在提示末尾追加一句梗（其它语言词典没有这个键，回退为空）
  const suffix = t('languageHintSuffix', '');
  return `${label}${cjk ? '：' : ': '}${name}${suffix}`;
};

/** @type {Record<LanguageCode, string>} Open Graph 的 og:locale 取值，与壁纸生成器的 SEO 规则一致 */
const OG_LOCALES = {
  zh_hans: 'zh_CN',
  zh_meme: 'zh_CN',
  zh_hant: 'zh_TW',
  yue: 'yue_HK',
  lzh: 'lzh',
  lzh_hans: 'lzh_Hans',
  ja: 'ja_JP',
  ko: 'ko_KR',
  en_us: 'en_US',
  ru: 'ru_RU',
  id: 'id_ID',
  de: 'de_DE',
};

/**
 * 同步整组 SEO 元信息：title / description / keywords / OG / Twitter / JSON-LD
 * @param {(selector: string, attribute: string, key: string, value: string) => void} setMeta
 * @param {string} pageTitle
 * @param {string} description
 */
const applySeoMeta = (setMeta, pageTitle, description) => {
  const appName = t('title', 'Blue Archive Logo Generator');
  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[name="keywords"]', 'name', 'keywords', t('metaKeywords', ''));
  setMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', appName);
  setMeta('meta[property="og:locale"]', 'property', 'og:locale', OG_LOCALES[currentLang]);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  const structured = document.getElementById('structuredData');
  if (structured) {
    try {
      const data = JSON.parse(structured.textContent || '{}');
      data.name = appName;
      data.description = description;
      structured.textContent = JSON.stringify(data);
    } catch { /* JSON-LD 解析失败时保留静态内容 */ }
  }
};

export const applyTranslations = () => {
  const html = document.documentElement;
  html.lang = LANGUAGE_LOCALES[currentLang];
  html.dataset.fontLang = currentLang;
  const appName = t('title', 'Blue Archive Logo Generator');
  // 标题结尾与壁纸生成器保持一致，统一带上站点署名后缀。
  const pageTitle = `${appName} - Minecraft(我的世界)MCNeko中文论坛`;
  document.title = pageTitle;
  const description = t('metaDescription', t('intro', 'Blue Archive style logo generator'));
  const setMeta = (selector, attribute, key, value) => {
    if (typeof value !== 'string' || value === '') return;
    let meta = document.head.querySelector(selector);
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute(attribute, key);
      document.head.append(meta);
    }
    meta.setAttribute('content', value);
  };
  applySeoMeta(setMeta, pageTitle, description);

  /** @type {Array<[string, (el: Element, value: string) => void]>} */
  const bind = [
    ['data-i18n', (el, value) => (el.textContent = value)],
    // 含标签的文案（例如页脚署名里的链接）按 HTML 写入，避免显示成纯文本
    ['data-i18n-html', (el, value) => (el.innerHTML = value)],
    ['data-i18n-label', (el, value) => el.setAttribute('label', value)],
    ['data-i18n-aria-label', (el, value) => el.setAttribute('aria-label', value)],
    ['data-i18n-content', (el, value) => el.setAttribute('content', value)],
    ['data-i18n-placeholder', (el, value) => el.setAttribute('placeholder', value)],
    ['data-i18n-title', (el, value) => el.setAttribute('title', value)],
  ];
  for (const [attribute, setter] of bind) {
    document.querySelectorAll(`[${attribute}]`).forEach((el) => {
      const key = el.getAttribute(attribute);
      if (key) setter(el, t(key, el.textContent ?? ''));
    });
  }
};

/**
 * 同步语言菜单选中项与触发器提示（与同域其它工具一致：下拉菜单单选态）
 * @param {LanguageCode} code
 */
export const syncLanguageSelector = (code) => {
  const langMenu = document.querySelector('.language-menu');
  if (langMenu) {
    if (!langMenu.hasAttribute('selects')) langMenu.setAttribute('selects', 'single');
    const menu = /** @type {HTMLElement & { value?: string }} */ (langMenu);
    if (menu.value !== code) menu.value = code;
  }
  const langTrigger = document.querySelector('.language-dropdown [slot="trigger"]');
  if (langTrigger) {
    const text = languageHint(code);
    langTrigger.setAttribute('aria-label', text);
    const tooltip = langTrigger.querySelector('mdui-tooltip');
    if (tooltip) tooltip.setAttribute('content', text);
  }
};

/**
 * @param {LanguageCode} code
 * @returns {Promise<boolean>}
 */
export const loadLangData = async (code) => {
  const ticket = ++loadToken;
  try {
    const data = await loadDictionary(code);
    if (ticket !== loadToken) return false;
    langData = data;
    currentLang = code;
    applyTranslations();
    applyMduiLocale(code);
    // 语言确定后写回地址栏，刷新或分享后保持同一语言
    syncLanguageParam(code);
    languageListeners.forEach((listener) => listener(code));
    return true;
  } catch (error) {
    if (ticket === loadToken) {
      console.error('Error loading language data:', error);
    }
    return false;
  }
};

/**
 * 切换语言：加载成功后再保存记录，失败保持原界面
 * @param {LanguageCode} code
 * @returns {Promise<boolean>}
 */
export const changeLang = async (code) => {
  if (!isLanguage(code)) return false;
  if (code === currentLang) {
    syncLanguageSelector(code);
    return true;
  }
  const applied = await loadLangData(code);
  if (!applied) {
    syncLanguageSelector(currentLang);
    return false;
  }
  saveLanguageCookie(code);
  syncLanguageSelector(code);
  return true;
};

/**
 * 记录「已应用到页面的共享语言」基线，用于判断是否需要跟随其它标签页。
 * @param {LanguageCode | ''} code
 */
export const setAppliedLanguageBaseline = (code) => {
  appliedLanguageBaseline = code;
};

/**
 * @param {(code: LanguageCode) => void} fn 语言应用成功后同步 mdui 组件自身的语言包
 */
export const setMduiLocaleApplier = (fn) => {
  applyMduiLocale = fn;
};

/**
 * @returns {Promise<Dictionary>}
 */
export const loadBaseDictionary = () =>
  loadDictionary('zh_hans').catch((error) => {
    console.error('Error loading base language data:', error);
    return /** @type {Dictionary} */ ({});
  });

/** @param {Dictionary} data */
export const setBaseDictionary = (data) => {
  baseLangData = data;
};
