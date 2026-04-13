/** eslint-disable */
import 'umi/typings';

// 声明全局的Android对象类型
declare global {
  interface Window {
    Android?: {
      navigateToFunction: (functionId: string, title: string, params?: string) => void;
      loginByAccount: (phone: string, password: string) => void;
      takeTonguePhoto: () => void;
      getPhotoBase64: (photoPath: string) => void;
      goToRegister: () => void;
      goToForgetPassword: () => void;
      startHeightFatMeasurement: (params: string) => void;
      // 版本与下载相关（App 内注入的方法）
      checkVersionUpdate?: (callbackName: string) => void;
      installLastDownloadedApk?: (callbackName: string) => void;
      downloadFile?: (url: string, callbackName: string) => void;
    };
    onLoginResult?: (result: any) => void;
    onTonguePhotoResult?: (result: any) => void;
    onPhotoBase64Result?: (base64Data: any) => void;
    onEcgDataReceived?: (data: any) => void;
    onHeightFatMeasurementResult?: (result: string) => void;
    onHeightFatMeasurementStatus?: (status: string) => void;
    // 版本与下载回调
    onVersionCheckResult?: (data: any) => void;
    onDownloadResult?: (result: any) => void;
    onInstallResult?: (result: any) => void;
  }
}

// 补充缺失的模块类型声明
declare module 'lodash/debounce';
declare module 'markdown-it';
