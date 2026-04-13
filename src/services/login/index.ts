import { request } from 'umi';

// 生成四则运算验证码
export function queryCaptcha(data: any) {
  return request('/app/minlogin/captcha', {
    method: 'POST',
    data,
    headers: {
      machineNo: (Math.random() * 10000).toFixed(0),
    },
  });
}

// 获取短信验证码
export function sendLoginVerifyCode(data: any) {
  return request('/app/minlogin/sendLoginVerifyCode', {
    method: 'POST',
    data,
  });
}

// 登录
export function loginResidentsByMobile(data: any) {
  return request('/app/minlogin/loginResidentsByMobile', {
    method: 'POST',
    data,
  });
}

// pad登录
export function padLogin(data: { mobile: string }) {
  return request('/app/minlogin/padLogin', {
    method: 'POST',
    data,
  });
}

// 获取当前登录人信息
export function getPersonInfo(data: any) {
  return request('/app/minlogin/getPersonInfo', {
    method: 'POST',
    data,
  });
}

// 医生端登录
export function loginByDoctor(data: any) {
  return request('/app/minlogin/loginByDoctor', {
    method: 'POST',
    data,
  });
}

// 退出登录
export function logoutByResidents(data: any) {
  return request('/app/minlogin/logoutByResidents', {
    method: 'POST',
    data,
  });
}
