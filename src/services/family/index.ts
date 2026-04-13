// 咨询人
import { request } from 'umi';

// 检查本人档案是否存在并返回默认咨询人
export const checkProfileExists = (data: any) => {
  return request('/app/ai-chat/proxy/checkProfileExists', {
    method: 'POST',
    data,
  });
};

// 获取当前登录人的全部家庭成员
export const getFamilyMembers = (data: any) => {
  return request('/app/ai-chat/proxy/getFamilyMembers', {
    method: 'POST',
    data,
  });
};

// 为当前登录人新增家庭成员
export const addFamilyMember = (data: any) => {
  return request('/app/ai-chat/proxy/addFamilyMember', {
    method: 'POST',
    data,
  });
};

// 将指定家庭成员设置为默认咨询人
export const setDefaultConsultant = (data: any) => {
  return request('/app/ai-chat/proxy/setDefaultConsultant', {
    method: 'POST',
    data,
  });
};

// 删除指定家庭成员（逻辑删除）
export const deleteFamilyMember = (data: any) => {
  return request('/app/ai-chat/proxy/deleteFamilyMember', {
    method: 'POST',
    data,
  });
};

// 根据FamilyId获取家庭成员详细信息
export const getFamilyMemberDetail = (data: any) => {
  return request('/app/ai-chat/proxy/getFamilyMemberDetail', {
    method: 'POST',
    data,
  });
};

// 获取关系下拉数据
export const getDictData = (data: any) => {
  return request('/app/ai-chat/proxy/getDictData', {
    method: 'POST',
    data,
  });
};

// 删除全部默认咨询人
export const clearAllDefaultConsultants = (data: any) => {
  return request('/app/ai-chat/proxy/clearAllDefaultConsultants', {
    method: 'POST',
    data,
  });
};

// 获取当前登录人的本人用户信息
export const getCurrentUserBasicInfo = (data: any) => {
  return request('/app/ai-chat/proxy/getCurrentUserBasicInfo', {
    method: 'POST',
    data,
  });
};
