/*
 * @Author: Marshall
 * @Date: 2026-01-29 09:26:44
 * @LastEditors: Marshall
 * @LastEditTime: 2026-01-29 09:31:53
 * @Description:
 * @FilePath: /hospital-smart-ai-helper/src/services/AIChat/guide.ts
 */
// 智能导诊
import { request } from 'umi';

// 获取下拉人员
export const getFamilyMembers = (params: any) => {
  return request('/app/appointments/personFamilyInfo/list', {
    method: 'GET',
    params,
  });
};

/** 获取全身部位 */
export const selectBodyPartByGender = (params: any) => {
  return request('/app/guide/selectBodyPartByGender', {
    method: 'GET',
    params,
  });
};

/** 获取传部位CODE查询子部位信息 */
export const selectBodyPartByCodeAndGender = (data: any) => {
  return request('/app/guide/selectBodyPartByCodeAndGender', {
    method: 'POST',
    data,
  });
};

/** 获取请求查询常用症状 */
export const querySymptomByCond = (data: any) => {
  return request('/app/guide/querySymptomByCond', {
    method: 'POST',
    data,
  });
};

/** 获取查询部位关联的症状信息 */
export const queryPartSymptomByCodes = (data: any) => {
  return request('/app/guide/queryPartSymptomByCodes', {
    method: 'POST',
    data,
  });
};

/** 获取症状的关联症状 */
export const querySymptomRelByIds = (data: any) => {
  return request('/app/guide/querySymptomRelByIds', {
    method: 'POST',
    data,
  });
};

/** 根据关键字模糊查询病症信息 */
export const querySymptomByKeyWord = (data: any) => {
  return request('/app/guide/querySymptomByKeyWord', {
    method: 'POST',
    data,
  });
};

/** 大模型推荐科室 */
export const recommendDepartments = (data: any) => {
  return request('/app/guide/recommendDepartments', {
    method: 'POST',
    data,
  });
};
