// 画布绘制用到的两张贴图（光环与十字）：加载完成后挂到 window 上供 canvas.js 使用。
// 用 import.meta.url 定位，部署到子目录时也不会 404。

/**
 * @param {string} src
 * @returns {Promise<HTMLImageElement>}
 */
const loadImg = (src) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
};

const haloUrl = new URL('../assets/image/halo.png', import.meta.url).href;
const crossUrl = new URL('../assets/image/cross.png', import.meta.url).href;

export default async () => {
  await Promise.all([
    loadImg(haloUrl).then((img) => (window.halo = img)),
    loadImg(crossUrl).then((img) => (window.cross = img)),
  ]);
};
