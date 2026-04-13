// 移动端适配方案
import 'amfe-flexible';

// 设置根字体大小的函数
function setRootFontSize() {
  const clientWidth = document.documentElement.clientWidth || document.body.clientWidth;
  const fontSize = clientWidth / 1920 * 16; // 以1920px宽度为基准，根字体16px
  
  document.documentElement.style.fontSize = fontSize + 'px';
}

// 初始化
setRootFontSize();

// 监听窗口大小变化
window.addEventListener('resize', setRootFontSize);
window.addEventListener('orientationchange', setRootFontSize);

export default {};
