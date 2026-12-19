// 简体文言（lzh_hans）不单独维护词典：加载时把 lzh.json 逐字转换为简体。
// 转换表按本项目 lzh.json 实际出现的汉字生成，只收录需要改形的字，
// 避免把整部繁简字典打进前端。lzh.json 新增繁体字时需要重新生成这张表。

/** @type {Record<string, string>} */
const TRADITIONAL_TO_SIMPLIFIED = {
  敗: '败',
  備: '备',
  標: '标',
  檔: '档',
  調: '调',
  風: '风',
  橫: '横',
  後: '后',
  環: '环',
  階: '阶',
  進: '进',
  庫: '库',
  來: '来',
  藍: '蓝',
  錄: '录',
  請: '请',
  設: '设',
  書: '书',
  題: '题',
  體: '体',
  圖: '图',
  縱: '纵',
  螢: '萤',
  語: '语',
  則: '则',
  組: '组',
};

/**
 * 逐字繁→简转换，只改字形，不动标点与 ASCII。
 * @param {unknown} value
 * @returns {string}
 */
export const toSimplified = (value) =>
  [...String(value ?? '')].map((ch) => TRADITIONAL_TO_SIMPLIFIED[ch] ?? ch).join('');

/**
 * 递归转换对象里的所有字符串值，键保持原样。
 * @template T
 * @param {T} input
 * @returns {T}
 */
export const convertDictionary = (input) => {
  if (typeof input === 'string') return /** @type {any} */ (toSimplified(input));
  if (Array.isArray(input)) return /** @type {any} */ (input.map((item) => convertDictionary(item)));
  if (input && typeof input === 'object') {
    /** @type {Record<string, unknown>} */
    const out = {};
    for (const [key, value] of Object.entries(input)) {
      out[key] = convertDictionary(value);
    }
    return /** @type {any} */ (out);
  }
  return input;
};
