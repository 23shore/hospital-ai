/* eslint-disable */
import VConsole from 'vconsole';

class VConsoleManager {
  private vConsole: VConsole | null = null;

  private isInitialized = false;

  /**
   * 初始化VConsole
   * @param forceShow 是否强制显示（无论环境如何）
   */
  init(forceShow = false) {
    if (this.isInitialized) {
      console.log('VConsole 已经初始化');
      return this.vConsole;
    }

    const isProduction = process.env.NODE_ENV === 'production';
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isWebView = /.*WebView.*/i.test(navigator.userAgent);

    // 开发环境、移动端或强制显示时启用VConsole
    const shouldShow = !isProduction || isMobile || isWebView || forceShow;

    if (shouldShow) {
      this.vConsole = new VConsole({
        theme: 'dark',
        defaultPlugins: ['system', 'network', 'element', 'storage'],
        maxLogNumber: 1000,
        onReady: () => {
          console.log('🚀 VConsole 已启动');
          this.logSystemInfo();
        },
      });

      this.isInitialized = true;
      return this.vConsole;
    }

    console.log('VConsole 在当前环境下未启用');
    return null;
  }

  /**
   * 销毁VConsole
   */
  destroy() {
    if (this.vConsole) {
      this.vConsole.destroy();
      this.vConsole = null;
      this.isInitialized = false;
      console.log('VConsole 已销毁');
    }
  }

  /**
   * 获取VConsole实例
   */
  getInstance() {
    return this.vConsole;
  }

  /**
   * 输出系统信息
   */
  private logSystemInfo() {
    console.group('📱 系统信息');
    console.log('🌐 User Agent:', navigator.userAgent);
    console.log('📱 Platform:', navigator.platform);
    console.log('🔍 Language:', navigator.language);
    console.log('📺 Screen:', `${screen.width}x${screen.height}`);
    console.log('🪟 Viewport:', `${window.innerWidth}x${window.innerHeight}`);
    console.log('🏗️ Environment:', process.env.NODE_ENV);

    // 检查Android接口
    if (window.Android) {
      console.log('✅ Android 接口已注入');
      console.log('📋 可用方法:', Object.keys(window.Android));
    } else {
      console.log('❌ Android 接口未注入');
    }

    console.groupEnd();
  }

  /**
   * 记录Android接口调用
   */
  logAndroidCall(method: string, params?: any) {
    if (!this.isInitialized) return;

    console.group(`📱 Android.${method}`);
    console.log('⏰ 调用时间:', new Date().toLocaleTimeString());
    if (params) {
      console.log('📝 参数:', params);
    }

    if (window.Android && window.Android[method as keyof typeof window.Android]) {
      console.log('✅ 方法存在，正在调用...');
      try {
        const androidMethod = window.Android[method as keyof typeof window.Android];
        let result: any;
        if (typeof androidMethod === 'function' && params) {
          result = androidMethod();
        } else {
          result = (androidMethod as any)(params);
        }
        console.log('✅ 调用成功');
        if (result !== undefined) {
          console.log('📄 返回值:', result);
        }
        return result;
      } catch (error) {
        console.error('❌ 调用失败:', error);
        return false;
      }
    } else {
      console.log('❌ 方法不存在');
      return false;
    }

    // console.groupEnd();
  }

  /**
   * 快捷方法：禁用软键盘
   */
  disableSoftKeyboard() {
    return this.logAndroidCall('disableSoftKeyboard');
  }

  /**
   * 快捷方法：启用软键盘
   */
  enableSoftKeyboard() {
    return this.logAndroidCall('enableSoftKeyboard');
  }
}

// 声明全局Android接口类型
declare global {
  interface Window {
    vConsoleManager?: VConsoleManager;
  }
}

// 创建全局单例
const vConsoleManager = new VConsoleManager();

// 挂载到window对象，方便调试
if (typeof window !== 'undefined') {
  window.vConsoleManager = vConsoleManager;
}

export default vConsoleManager;
