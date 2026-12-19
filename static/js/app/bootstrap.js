import { initI18n } from '../language/language.js';
import { MDUI_LOCALES } from '../i18n/i18n.js';
import loadImages from '../render/loadImages.js';
import LogoCanvas from '../canvas.js';

void (async function () {
  await initI18n({
    setMduiLocale: (code) => {
      void mdui.setLocale(MDUI_LOCALES[code]);
    },
  });
  await loadImages();
  const logo = new LogoCanvas();
  await logo.draw();
})();
