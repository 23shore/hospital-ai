import { request } from 'umi';

// 注册&登录一体接口
export function potentialLogin(data: any) {
  return request('/app/minlogin/potentialLogin', {
    method: 'POST',
    data,
  });
}

// 根据手机号获取单位/学校机构
export function queryPotential(params: any) {
  return request('/app/minlogin/queryPotential', {
    method: 'GET',
    params,
  });
}