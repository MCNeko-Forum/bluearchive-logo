import debounce from './core/debounce.js';
import { notify } from './core/dom.js';
import settings from './settings.js';
import loadFont from './render/loadFont.js';
import { onLanguageChange, t } from './i18n/i18n.js';

const {
  canvasHeight,
  canvasWidth,
  fontSize,
  horizontalTilt,
  textBaseLine,
  graphOffset,
  paddingX,
  hollowPath,
} = settings;
// 字重统一写 900：韩文回退字体 Source Han Sans VF 取 900 的字形；RoGSans / GlowSans 的
// @font-face 被 loadFont.js 放宽成 1 1000，请求 900 会命中真实字形而不是合成粗体。
const font = `900 ${fontSize}px RoGSanSrfStd-Bd, GlowSansSC-Normal-Heavy_diff, SourceHanSansK-Heavy, apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif`;

/** @typedef {HTMLElement & { value: string }} TextField */

export default class LogoCanvas {
  /** @type {HTMLCanvasElement} */
  canvas;
  /** @type {CanvasRenderingContext2D} */
  ctx;
  /** @type {string} */
  textL = '';
  /** @type {string} */
  textR = '';
  // 用户是否手动改过输入框：改过之后切换语言不再替换默认文字
  editedL = false;
  editedR = false;
  /** @type {TextMetrics | null} */
  textMetricsL = null;
  /** @type {TextMetrics | null} */
  textMetricsR = null;
  canvasWidthL = canvasWidth / 2;
  canvasWidthR = canvasWidth / 2;
  textWidthL = 0;
  textWidthR = 0;
  graphOffset = graphOffset;
  transparentBg = false;

  constructor() {
    this.canvas = /** @type {HTMLCanvasElement} */ (document.querySelector('#canvas'));
    this.ctx = /** @type {CanvasRenderingContext2D} */ (this.canvas.getContext('2d'));
    this.canvas.height = canvasHeight;
    this.canvas.width = canvasWidth;
    this.bindEvent();
    this.applyDefaultText();
    onLanguageChange(() => this.applyDefaultText());
  }

  // 把输入框与画布文字同步为当前语言的默认值（用户改过的输入框保持原样）
  applyDefaultText() {
    const elL = /** @type {TextField} */ (document.querySelector('#textL'));
    const elR = /** @type {TextField} */ (document.querySelector('#textR'));
    if (!this.editedL) {
      this.textL = t('defaultLeft', 'Blue');
      elL.value = this.textL;
    }
    if (!this.editedR) {
      this.textR = t('defaultRight', 'Archive');
      elR.value = this.textR;
    }
    void this.draw();
  }

  async draw() {
    const loading = /** @type {HTMLElement} */ (document.querySelector('#loading'));
    loading.classList.remove('hide');
    const c = this.ctx;
    //predict canvas width
    try {
      await loadFont(this.textL + this.textR);
    } finally {
      loading.classList.add('hide');
    }
    c.font = font;
    this.textMetricsL = c.measureText(this.textL);
    this.textMetricsR = c.measureText(this.textR);
    this.setWidth();
    //clear canvas
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    //Background
    if (!this.transparentBg) {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    //blue text -> halo -> black text -> cross
    c.font = font;
    c.fillStyle = '#128AFA';
    c.textAlign = 'end';
    c.setTransform(1, 0, horizontalTilt, 1, 0, 0);
    c.fillText(this.textL, this.canvasWidthL, this.canvas.height * textBaseLine);
    c.resetTransform(); //restore don't work
    c.drawImage(
      window.halo,
      this.canvasWidthL - this.canvas.height / 2 + this.graphOffset.X,
      this.graphOffset.Y,
      canvasHeight,
      canvasHeight
    );
    c.fillStyle = '#2B2B2B';
    c.textAlign = 'start';
    if (this.transparentBg) {
      c.globalCompositeOperation = 'destination-out';
    }
    c.strokeStyle = 'white';
    c.lineWidth = 12;
    c.setTransform(1, 0, horizontalTilt, 1, 0, 0);
    c.strokeText(this.textR, this.canvasWidthL, this.canvas.height * textBaseLine);
    c.globalCompositeOperation = 'source-over';
    c.fillText(this.textR, this.canvasWidthL, this.canvas.height * textBaseLine);
    c.resetTransform();
    const graph = {
      X: this.canvasWidthL - this.canvas.height / 2 + graphOffset.X,
      Y: this.graphOffset.Y,
    };
    c.beginPath();
    c.moveTo(
      graph.X + (hollowPath[0][0] / 500) * canvasHeight,
      graph.Y + (hollowPath[0][1] / 500) * canvasHeight
    );
    for (let i = 1; i < 4; i++) {
      c.lineTo(
        graph.X + (hollowPath[i][0] / 500) * canvasHeight,
        graph.Y + (hollowPath[i][1] / 500) * canvasHeight
      );
    }
    c.closePath();
    if (this.transparentBg) {
      c.globalCompositeOperation = 'destination-out';
    }
    c.fillStyle = 'white';
    c.fill();
    c.globalCompositeOperation = 'source-over';
    c.drawImage(
      window.cross,
      this.canvasWidthL - this.canvas.height / 2 + graphOffset.X,
      this.graphOffset.Y,
      canvasHeight,
      canvasHeight
    );
  }

  bindEvent() {
    /**
     * @param {'textL' | 'textR'} id
     * @param {TextField} el
     */
    const process = (id, el) => {
      this[id] = el.value;
      if (id === 'textL') this.editedL = true;
      else this.editedR = true;
      void this.draw();
    };
    for (const id of /** @type {const} */ (['textL', 'textR'])) {
      const el = /** @type {TextField} */ (document.getElementById(id));
      // composition 事件是冒泡且 composed 的，会穿透 mdui-text-field 的 shadow DOM 到达宿主，
      // 所以直接监听宿主即可判断是否处于输入法组字状态（组字期间不重绘）。
      let composing = false;
      el.addEventListener('compositionstart', () => (composing = true));
      el.addEventListener('compositionend', () => {
        composing = false;
        process(id, el);
      });
      el.addEventListener(
        'input',
        debounce(() => {
          if (composing) return;
          process(id, el);
        }, 300)
      );
    }
    /** @type {HTMLElement} */ (document.querySelector('#save')).addEventListener('click', () =>
      this.saveImg()
    );
    /** @type {HTMLElement} */ (document.querySelector('#copy')).addEventListener('click', () =>
      void this.copyImg()
    );
    const tSwitch = /** @type {HTMLElement & { checked: boolean }} */ (
      document.querySelector('#transparent')
    );
    tSwitch.addEventListener('change', () => {
      this.transparentBg = tSwitch.checked;
      void this.draw();
    });
    const gx = /** @type {TextField} */ (document.querySelector('#graphX'));
    const gy = /** @type {TextField} */ (document.querySelector('#graphY'));
    gx.addEventListener('input', () => {
      this.graphOffset.X = parseInt(gx.value);
      void this.draw();
    });
    gy.addEventListener('input', () => {
      this.graphOffset.Y = parseInt(gy.value);
      void this.draw();
    });
  }

  setWidth() {
    this.textWidthL =
      /** @type {TextMetrics} */ (this.textMetricsL).width -
      (textBaseLine * canvasHeight +
        /** @type {TextMetrics} */ (this.textMetricsL).fontBoundingBoxDescent) *
        horizontalTilt;
    this.textWidthR =
      /** @type {TextMetrics} */ (this.textMetricsR).width +
      (textBaseLine * canvasHeight -
        /** @type {TextMetrics} */ (this.textMetricsR).fontBoundingBoxAscent) *
        horizontalTilt;
    //extend canvas
    if (this.textWidthL + paddingX > canvasWidth / 2) {
      this.canvasWidthL = this.textWidthL + paddingX;
    } else {
      this.canvasWidthL = canvasWidth / 2;
    }
    if (this.textWidthR + paddingX > canvasWidth / 2) {
      this.canvasWidthR = this.textWidthR + paddingX;
    } else {
      this.canvasWidthR = canvasWidth / 2;
    }
    this.canvas.width = this.canvasWidthL + this.canvasWidthR;
  }

  /** @returns {Promise<Blob>} */
  generateImg() {
    /** @type {HTMLCanvasElement} */
    let outputCanvas;
    if (
      this.textWidthL + paddingX < canvasWidth / 2 ||
      this.textWidthR + paddingX < canvasWidth / 2
    ) {
      outputCanvas = document.createElement('canvas');
      outputCanvas.width = this.textWidthL + this.textWidthR + paddingX * 2;
      outputCanvas.height = this.canvas.height;
      const ctx = /** @type {CanvasRenderingContext2D} */ (outputCanvas.getContext('2d'));
      ctx.drawImage(
        this.canvas,
        canvasWidth / 2 - this.textWidthL - paddingX,
        0,
        this.textWidthL + this.textWidthR + paddingX * 2,
        this.canvas.height,
        0,
        0,
        this.textWidthL + this.textWidthR + paddingX * 2,
        this.canvas.height
      );
    } else {
      outputCanvas = this.canvas;
    }
    return new Promise((resolve, reject) => {
      outputCanvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject();
        }
      });
    });
  }

  saveImg() {
    void this.generateImg().then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.textL}${this.textR}_ba-style@nulla.top.png`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  async copyImg() {
    try {
      const blob = await this.generateImg();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      notify('copySuccess', '图片已成功复制');
    } catch (error) {
      console.error("can't copy", error);
      notify('copyFailed', '复制失败，请改用保存');
    }
  }
}
