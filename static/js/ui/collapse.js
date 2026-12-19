// mdui-collapse-item 的 active 只在 JS 属性上，不反射到 attribute；
// 用 open/close 事件把展开态同步到 attribute，供样式里的箭头旋转使用。
document.querySelectorAll('mdui-collapse-item').forEach((item) => {
  item.addEventListener('open', () => item.setAttribute('active', ''));
  item.addEventListener('close', () => item.removeAttribute('active'));
});
