// 标题生成器入口：只负责引用各功能模块，具体实现按功能分目录存放。
// 目录约定：
//   app/     主题色与启动流程
//   core/    DOM 查询、防抖等通用工具
//   i18n/    词典、翻译绑定与 mdui 语言包
//   language/ 语言下拉菜单与初始化流程
//   render/  字体与贴图加载
//   ui/      通用界面行为（折叠面板等）

import './app/theme.js';
import './core/dom.js';
import './i18n/mdui-locale.js';
import './i18n/meme-credit.js';
import './ui/collapse.js';
import './app/bootstrap.js';
