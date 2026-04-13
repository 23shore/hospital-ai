import { logoutByResidents } from '@/services/login';
import { history } from 'umi';
import dayjs from 'dayjs';
import { padLogin } from "@/services/login";
import { message } from "antd";

// 退出登录
export const logOut = () => {
  localStorage.clear();
  logoutByResidents({ platmCode: '4' }).then((res: any) => {
    history.replace(`/aiChat?showLogin=${dayjs().valueOf()}`);
  });
};

// 退出登录-pad端
export const logOutForPad = () => {
  window?.Android?.logout();
  // localStorage.clear();
};

// 通用自动登录方法
export const autoLogin = async (mobile: string) => {
  if (!mobile) {
    console.warn('未找到mobile参数，无法自动登录');
    return false;
  }

  try {
    console.log('开始自动登录，mobile:', mobile);
    sessionStorage.setItem('webview_mobile', mobile);
    
    const response = await padLogin({ mobile });
    
    // 适配新的返回格式：resultCode: "0" 表示成功
    if (response.resultCode === "0") {
      console.log('自动登录成功:', response);
      message.success('登录成功');
      
      // 保存用户信息和登录状态
      if (response.resultObject) {
        sessionStorage.setItem('userInfo', JSON.stringify(response.resultObject));
      }
      return true;
    } else {
      console.error('自动登录失败:', response.resultMsg);
      message.error(response.resultMsg || '登录失败');
      return false;
    }
  } catch (error) {
    console.error('自动登录异常2:', JSON.stringify(error));
    message.error('登录失败，请稍后重试');
    return false;
  }
};
