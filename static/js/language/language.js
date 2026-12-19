// 语言下拉菜单与界面语言初始化流程。
// 词典与翻译绑定在 i18n/i18n.js，本模块只负责菜单与启动顺序。

import {
  LANGUAGE_CODES,
  LANGUAGE_LABELS,
  changeLang,
  detectSystemLanguage,
  languageFromURL,
  languageHint,
  loadBaseDictionary,
  loadLangData,
  readLegacyLocalLanguage,
  readSharedLanguage,
  saveLanguageCookie,
  setAppliedLanguageBaseline,
  setBaseDictionary,
  setMduiLocaleApplier,
  syncLanguageSelector,
  watchSharedLanguage,
  getLanguage,
} from '../i18n/i18n.js';

/** @typedef {import('../i18n/i18n.js').LanguageCode} LanguageCode */

// 语言切换：与同域其它工具一致的图标按钮 + 下拉菜单（mdui-dropdown + mdui-menu）
const createLanguageDropdown = () => {
  const dropdown = document.createElement('mdui-dropdown');
  dropdown.className = 'language-dropdown';

  const trigger = document.createElement('mdui-button');
  trigger.setAttribute('slot', 'trigger');
  trigger.setAttribute('variant', 'text');
  trigger.setAttribute('icon-only', '');
  const initialHint = languageHint(getLanguage());
  trigger.setAttribute('aria-label', initialHint);

  const tooltip = document.createElement('mdui-tooltip');
  tooltip.setAttribute('content', initialHint);
  const icon = document.createElement('span');
  icon.className = 'material-symbols-outlined';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = 'translate';
  tooltip.appendChild(icon);
  trigger.appendChild(tooltip);

  const menu = document.createElement('mdui-menu');
  menu.className = 'language-menu';
  menu.setAttribute('selects', 'single');
  for (const code of LANGUAGE_CODES) {
    const item = document.createElement('mdui-menu-item');
    item.setAttribute('value', code);
    item.textContent = LANGUAGE_LABELS[code];
    menu.appendChild(item);
  }

  // 菜单项选中后派发 change；菜单项内部焦点元素会拦截 click，所以监听菜单而不是逐项
  menu.addEventListener('change', () => {
    const code = /** @type {HTMLElement & { value?: string }} */ (menu).value;
    if (!code || code === getLanguage()) return;
    void changeLang(/** @type {LanguageCode} */ (code));
  });

  dropdown.appendChild(trigger);
  dropdown.appendChild(menu);
  return dropdown;
};

/**
 * @param {{ setMduiLocale: (code: LanguageCode) => void }} options
 * @returns {Promise<LanguageCode>}
 */
export const initI18n = async (options) => {
  setMduiLocaleApplier(options.setMduiLocale);

  const topbarActions = document.querySelector('.topbar-actions');
  const dropdown = createLanguageDropdown();
  if (topbarActions) topbarActions.appendChild(dropdown);

  setBaseDictionary(await loadBaseDictionary());

  // 地址栏 ?lang= → 共享记录 → 历史 Cookie → 旧 localStorage → 浏览器语言
  const urlLanguage = languageFromURL(location.search);
  const shared = readSharedLanguage();
  const legacyLocal = urlLanguage || shared.code ? '' : readLegacyLocalLanguage();
  const initial = urlLanguage || shared.code || legacyLocal || detectSystemLanguage();
  // 与其它标签页比对共享记录时的基线：当前已读取到的共享语言
  setAppliedLanguageBaseline(shared.code);

  const applied = await loadLangData(initial);
  if (!applied && initial !== 'zh_hans') {
    await loadLangData('zh_hans');
  }

  syncLanguageSelector(getLanguage());
  // 首次成功加载后，把历史记录或旧本地记录提升为共享记录（地址栏已明确指定的不覆盖共享记录）
  if (getLanguage() === initial && !urlLanguage && (shared.legacy || legacyLocal)) {
    saveLanguageCookie(getLanguage());
  }

  watchSharedLanguage(async (code) => {
    const ok = await loadLangData(code);
    if (ok) syncLanguageSelector(code);
    return ok;
  });

  return getLanguage();
};
