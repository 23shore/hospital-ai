// 移动端适配
import './utils/flexible';
import { RequestConfig, history } from 'umi';
import { message } from 'antd';
import { getUrlParams } from './utils/common';
import { autoLogin } from './utils/login';
import dayjs from 'dayjs';
import { clearAuthority } from './utils/authority';

// 错误处理函数
// const errorHandler = (error) => {
//     debugger;
//     return Promise.reject(error);
// };

const authHeaderInterceptor = (url: string, options: RequestConfig) => {
  const authHeader = {
    // cookie: getAuthority().cookie || '',
  };
  return {
    url: `${url}`,
    options: {
      ...options,
      interceptors: true,
      headers: { ...options.headers, ...authHeader },
    },
  };
};

export const request: RequestConfig = {
  // 超时时间
  timeout: 6000000,
  // errorHandler,
  // 新增自动添加AccessToken的请求前拦截器
  requestInterceptors: [authHeaderInterceptor],
  // 新增自动处理后端返回的Token过期的响应拦截器
  responseInterceptors: [
    // 一个二元组，第一个元素是 request 拦截器，第二个元素是错误处理
    [
      (response: any) => {
        // 判断响应数据是否为数组，如果是数组则取第一个元素
        const responseData = Array.isArray(response?.data) ? response.data[0] : response?.data;
        const { resultCode, resultMsg } = responseData || {};

        if (resultCode !== '0') {
          message.error(resultMsg || '服务器繁忙');
        }
        return response;
      },
      async (error: any) => {
        const { code, response } = error;
        if ([0, 401, 403, 504].includes(Number(response?.status))) {
          // 如果是followup系统
          const mobile = sessionStorage.getItem('webview_mobile');
          if (mobile) {
            // 尝试自动重新登录
            console.log('尝试自动重新登录', JSON.stringify(error));
            await autoLogin(mobile);
            // 登录失败，跳转到随访页面
            location.href = `/followup?mobile=${mobile}`;
            // history.replace(`/followup?mobile=${mobile}`);
            return Promise.reject(error);
          }

          // 如果是智能体管理系统
          if (history.location.pathname.includes('aiManager')) {
            // 清空用户信息
            clearAuthority();
            // 登录失败，跳转到随访页面
            history.replace(`${location.pathname}?showLogin=1`);
            return Promise.reject(error);
          }

          // AiChat平台-清空用户信息
          clearAuthority();
          const params = getUrlParams();
          history.replace(`/aiChat?model=${params?.model || 'lingShan'}&showLogin=${dayjs().valueOf()}`);
        }
        if (response?.status === 404) {
          message.error('服务出错');
        }
        if (!response && code !== 'ERR_CANCELED') {
          message.error('您的网络发生异常，无法连接服务器');
        }
        // if (process.env.NODE_ENV !== 'development') {
        //   history.replace('/login');
        // }
        return Promise.reject(error);
      },
    ],
  ],
};

dayjs.locale('zh-cn');
