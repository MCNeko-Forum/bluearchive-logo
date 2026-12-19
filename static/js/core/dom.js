// DOM 查询与提示消息的公共封装。
// mdui 通过 CDN 的 global 版引入，全局变量 mdui 由 index.html 里的同步脚本挂到 window 上。

import { t } from '../i18n/i18n.js';

// Element.prototype.replaceChildren 需要 Chromium 86+ / Firefox 78+ / Safari 14+，
// 低于这个版本时用等价实现补上。
if (typeof Element.prototype.replaceChildren !== 'function') {
  Element.prototype.replaceChildren = function replaceChildrenFallback(...nodes) {
    while (this.firstChild) this.removeChild(this.firstChild);
    this.append(...nodes);
  };
}

/**
 * @param {string} id
 * @returns {HTMLElement}
 */
export const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/**
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {NodeListOf<Element>}
 */
export const $$ = (selector, root = document) => root.querySelectorAll(selector);

/**
 * 与操作结果相关的提示统一走 mdui 消息条；mdui 不可用时回退到 console。
 * @param {string} key 词典键
 * @param {string} fallback 词典缺键时的兜底文案
 */
export function notify(key, fallback) {
  const message = t(key, fallback);
  // 不传 closeable：消息条不带关闭按钮，到时自动消失。
  return mdui.snackbar({ message });
}
