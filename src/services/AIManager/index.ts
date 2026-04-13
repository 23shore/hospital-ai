import { request } from 'umi';

// 获取我的菜单
export function queryMyMenuList(data: any) {
  return request('/app/agent/agentMenu/queryMyMenuList', {
    method: 'POST',
    data,
  });
}

// 启用、停用平台用户
export function updateState(data: any) {
  return request('/app/agent/agentlogin/updateState', {
    method: 'POST',
    data,
  });
}

// 管理员修改密码
export function updatePwd(data: any) {
  return request('/app/agent/agentlogin/updatePwd', {
    method: 'POST',
    data,
  });
}

// 发送登录短信验证码
export function sendLoginVerifyCode(data: any) {
  return request('/app/agent/agentlogin/sendLoginVerifyCode', {
    method: 'POST',
    data,
  });
}

// 注册智能体用户
export function registerAgentUser(data: any) {
  return request('/app/agent/agentlogin/registerAgentUser', {
    method: 'POST',
    data,
  });
}

// 查询平台用户列表
export function queryAgentUserPageList(data: any) {
  return request('/app/agent/agentlogin/queryAgentUserPageList', {
    method: 'POST',
    data,
  });
}

// 解绑登录信息
export function logoutByResidents(data: any) {
  return request('/app/agent/agentlogin/logoutByResidents', {
    method: 'POST',
    data,
  });
}

/**
 * 登录页查询规则以及参数方法
 */
export async function loginRules(params: any) {
  return request('/app/agent/agentlogin/login/rules', {
    method: 'POST',
    returnAll: true,
    data: params,
  });
}

// 智能体登录
export function loginByAgent(data: any) {
  return request('/app/agent/agentlogin/loginByAgent', {
    method: 'POST',
    data,
  });
}

// 生成四则运算验证码
export function queryCaptcha(data: any) {
  return request('/app/agent/agentlogin/captcha', {
    method: 'POST',
    data: { uuid: data?.uuid, loginType: data?.loginType },
    headers: {
      machineNo: data?.machineNo,
    },
  });
}

// 新增平台用户
export function addPlatformUser(data: any) {
  return request('/app/agent/agentlogin/addPlatformUser', {
    method: 'POST',
    data,
  });
}

// 获取智能体市场列表
export function getAgentMarketList(data: any) {
  return request('/app/agent/agent_info/selectWithApplyStatus', {
    method: 'POST',
    data,
  });
}

// 查看智能体接入信息
export function getAgentApplyInfo(data: any) {
  return request('/app/agent/agent_apply/queryAgentInfo', {
    method: 'POST',
    data,
  });
}

// 查看智能体申请详情
export function getAgentApplyDetail(data: any) {
  return request('/app/agent/agent_apply/queryApplyDetail', {
    method: 'POST',
    data,
  });
}

// 提交智能体申请
export function handleAgentApply(data: any) {
  return request('/app/agent/agent_apply/submit', {
    method: 'POST',
    data,
  });
}

// 取消智能体申请
export function handleAgentApplyCancel(data: any) {
  return request('/app/agent/agent_apply/cancel', {
    method: 'POST',
    data,
  });
}

// 查询智能体平台用户列表
export function getAgentUserList(data: any) {
  return request('/app/agent/agentlogin/queryAgentUserPageList', {
    method: 'POST',
    data,
  });
}

// 管理员新增智能体平台用户
export function handleAgentPlatformUserAdd(data: any) {
  return request('/app/agent/agentlogin/addPlatformUser', {
    method: 'POST',
    data,
  });
}

// 管理员修改智能体平台用户密码
export function handleAgentPlatformUserUpdatePwd(data: any) {
  return request('/app/agent/agentlogin/updatePwd', {
    method: 'POST',
    data,
  });
}

// 管理员修改智能体平台用户状态
export function handleAgentPlatformUserStateUpdate(data: any) {
  return request('/app/agent/agentlogin/updateState', {
    method: 'POST',
    data,
  });
}

// 管理员根据用户id查询已通过智能体列表
export function getAgentPassApplyListByUserId(data: any) {
  return request('/app/agent/agent_apply/queryPassApply', {
    method: 'POST',
    data,
  });
}

// 获取工作台智能体统计
export function getWorkspaceAgentStatistics(data: any) {
  return request('/app/agent/agent_apply/groupMyApply', {
    method: 'POST',
    data,
  });
}

// 获取工作台智能体列表
export function getWorkspaceAgentList(data: any) {
  return request('/app/agent/agent_apply/queryMyApply', {
    method: 'POST',
    data,
  });
}

// 智能体列表
export function searchAgentDetail(data: any) {
  return request('/app/agent/agent_info/searchAgentDetail', {
    method: 'POST',
    data,
  });
}

// 智能体编辑
export function editAgent(data: any) {
  return request('/app/agent/agent_info/editAgent', {
    method: 'POST',
    data,
  });
}

// 失效智能体
export function handleAgentInvalidate(data: any) {
  return request('/app/agent/agent_apply/disEfftive', {
    method: 'POST',
    data,
  });
}

// 上下架智能体
export function updateAgentStatus(data: any) {
  return request(`/app/agent/agent_info/updateAgentStatus?agentId=${data.agentId}&status=${data.status}`, {
    method: 'POST',
    data: {},
  });
}
// 查询上架智能体ID和名称
export function selectAgentShortenInfo(data?: any) {
  return request('/app/agent/agent_info/selectAgentShortenInfo', {
    method: 'POST',
    data,
  });
}
// 查询授权应用详情
export function queryAuthAgentDetail(data?: any) {
  return request('/app/agent/agent_apply/queryAuthAgentDetail', {
    method: 'POST',
    data,
  });
}
// 申请审核
export function searchApplyDetail(data: any) {
  return request('/app/agent/agent_apply/searchApplyDetail', {
    method: 'POST',
    data,
  });
}
// 授权智能体
export function authAgent(data: any) {
  return request('/app/agent/agent_apply/authAgent', {
    method: 'POST',
    data,
  });
}

// 申请信息详情
export function getApplyDetailInfo(data: any) {
  return request('/app/agent/agent_apply/getApplyDetailInfo', {
    method: 'POST',
    data,
  });
}

// 获取当前人员的app_id和app_key
export function getCurrentUserAppKey(data: any) {
  return request('/app/agent/agent_apply/getCurrentUserAppKey', {
    method: 'POST',
    data,
  });
}

// 智能体申请审核
export function auditApply(data: any) {
  return request('/app/agent/agent_apply/auditApply', {
    method: 'POST',
    data,
  });
}

// 校验手机号的唯一性
export function validMobile(data: any) {
  return request('/app/agent/agentlogin/validMobile', {
    method: 'POST',
    data,
  });
}
