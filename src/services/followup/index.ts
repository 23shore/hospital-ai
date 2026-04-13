import { request } from 'umi';

// 查询随访计划列表
export async function queryPadPageList(params: {
  personName?: string;
  startDate?: string;
  current: number;
  size: number;
}) {
  return request('/app/followUpPlan/queryPadPageList', {
    method: 'POST',
    data: params,
  });
}

// 查询标签列表
export async function queryTagList() {
  return request('/app/followUpPlan/queryTagList', {
    method: 'POST',
  });
}

// 保存患者信息
export async function saveByPad(data: {
  tags: Array<{ tagId: string }>;
  personName: string;
  mobile: string;
  sex: number;
  birthday: string;
}) {
  return request('/app/followUpPlan/saveByPad', {
    method: 'POST',
    data,
  });
}

// 更新患者标签
export async function updatePersonTag(data: {
  tags: Array<{ tagId: string | number }>;
  personId: string | number;
}) {
  return request('/app/followUpPlan/updatePersonTag', {
    method: 'POST',
    data,
  });
}

// 根据手机号查询用户信息
export async function queryPersonByKey(params: { key: string }) {
  return request('/app/followUpPlan/queryPersonByKey', {
    method: 'POST',
    data: params,
  });
}

// 随访统计查询
export async function countPad() {
  return request('/app/followUpPlan/countPad', {
    method: 'POST',
  });
}

// 提交pad单个随访任务
export async function submitTaskByPad(data: {
  instId: string;
  taskResult?: string;
  taskParam?: string;
  optionList?: any[];
}) {
  return request('/app/followUpPlan/submitTaskByPad', {
    method: 'POST',
    data,
  });
}

// 完成随访计划
export async function complete(data: {
  planId: number | string;
  personId: number | string;
}) {
  return request('/app/followUpPlan/completePad', {
    method: 'POST',
    data,
  });
}

// 根据instId查询随访实例数据
export async function getFollowInstByInstId(data: { id: string }) {
  return request('/app/followUpPlan/getFollowInstByInstId', {
    method: 'POST',
    data,
  });
}

// 查询患者详情
export async function queryPadPersonDetail(params: {
  personId: number | string;
  startDate: string;
}) {
  return request('/app/followUpPlan/queryPadPersonDetail', {
    method: 'POST',
    data: params,
  });
}

// 获取患者列表
export async function getPatientList(params: {
  page: number;
  pageSize: number;
  keyword?: string;
  date?: string;
  department?: string;
  status?: string;
}) {
  return request('/app/followUp/patients', {
    method: 'GET',
    params,
  });
}

// 新增患者
export async function addPatient(data: {
  name: string;
  gender: string;
  age: number;
  phone: string;
  idCard: string;
  avatar?: string;
  diseases?: string[];
  address?: string;
  birthDate?: string;
  remarks?: string;
}) {
  return request('/app/followUp/patients', {
    method: 'POST',
    data,
  });
}

// 获取患者详情
export async function getPatientDetail(patientId: string) {
  return request(`/app/followUp/patients/${patientId}`, {
    method: 'GET',
  });
}

// 更新患者信息
export async function updatePatient(patientId: string, data: any) {
  return request(`/app/followUp/patients/${patientId}`, {
    method: 'PUT',
    data,
  });
}

// 删除患者
export async function deletePatient(patientId: string) {
  return request(`/app/followUp/patients/${patientId}`, {
    method: 'DELETE',
  });
}

// 获取随访记录列表
export async function getFollowUpRecords(params: {
  patientId?: string;
  page?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
}) {
  return request('/app/followUp/records', {
    method: 'GET',
    params,
  });
}

// 创建随访记录
export async function createFollowUpRecord(data: {
  patientId: string;
  followUpDate: string;
  followUpType: string;
  content: string;
  nextFollowUpDate?: string;
  status?: string;
  attachments?: string[];
}) {
  return request('/app/followUp/records', {
    method: 'POST',
    data,
  });
}

// 更新随访记录
export async function updateFollowUpRecord(recordId: string, data: any) {
  return request(`/app/followUp/records/${recordId}`, {
    method: 'PUT',
    data,
  });
}

// 获取随访统计数据
export async function getFollowUpStatistics(params?: {
  department?: string;
  startDate?: string;
  endDate?: string;
}) {
  return request('/app/followUp/statistics', {
    method: 'GET',
    params,
  });
}

// 获取随访模板列表
export async function getFollowUpTemplates(params?: {
  type?: string;
  department?: string;
}) {
  return request('/app/followUp/templates', {
    method: 'GET',
    params,
  });
}

// 创建随访模板
export async function createFollowUpTemplate(data: {
  name: string;
  type: string;
  department: string;
  content: string;
  fields: any[];
}) {
  return request('/app/followUp/templates', {
    method: 'POST',
    data,
  });
}

// 批量导入患者
export async function batchImportPatients(data: {
  file: File;
  department: string;
}) {
  const formData = new FormData();
  formData.append('file', data.file);
  formData.append('department', data.department);

  return request('/app/followUp/patients/batch-import', {
    method: 'POST',
    data: formData,
  });
}

// 导出患者数据
export async function exportPatients(params: {
  keyword?: string;
  department?: string;
  startDate?: string;
  endDate?: string;
}) {
  return request('/app/followUp/patients/export', {
    method: 'GET',
    params,
    responseType: 'blob',
  });
}

// 获取部门列表
export async function getDepartments() {
  return request('/app/system/departments', {
    method: 'GET',
  });
}

// 获取医生列表
export async function getDoctors(params?: {
  department?: string;
  keyword?: string;
}) {
  return request('/app/system/doctors', {
    method: 'GET',
    params,
  });
}

// 发送随访提醒
export async function sendFollowUpReminder(data: {
  patientIds: string[];
  message: string;
  type: 'sms' | 'email' | 'phone';
}) {
  return request('/app/followUp/reminders', {
    method: 'POST',
    data,
  });
}

// 文件上传接口
export async function uploadFile(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  return request('/app/file/uploadForPc', {
    method: 'POST',
    data: formData,
  });
}

// 查询pad端人员信息
export async function getFollowPersonByPersonId(data: { personId: string }) {
  return request('/app/followUpPlan/getFollowPersonByPersonId', {
    method: 'POST',
    data,
  });
}

// 提交问卷答案
export async function submitQuestionnaireAnswers(data: {
  instId: string;
  personId: string;
  answers: Array<{
    questionId: string;
    questionTitle: string;
    answer: string | string[];
    type: string;
  }>;
}) {
  return request('/app/followUpPlan/submitQuestionnaireAnswers', {
    method: 'POST',
    data,
  });
}

// 获取微信二维码
export async function getWxQrcode() {
  return request('/app/followUpPlan/getWxQrcode', {
    method: 'POST',
    data: {
      flag: '0',
    },
  });
}

// 查询问卷列表
export async function getQuestionnaireList(params: {
  classId?: string | null;
  name?: string;
}) {
  return request('/app/followUpConfig/questionnaireList', {
    method: 'POST',
    data: params,
  });
}

// 查询问卷分类列表
export async function getQuestionnaireClassList() {
  return request('/app/followUpConfig/questionnaireClassList', {
    method: 'POST',
  });
}

// 保存随访计划
export async function saveFollowUpPlan(data: {
  configId?: string;
  planName: string;
  questionnaireIds: string[];
  taskTypes: number[];
}) {
  return request('/app/followUpConfig/save', {
    method: 'POST',
    data,
  });
}

// 查询随访计划列表
export async function getFollowUpPlanList(params: { planName?: string }) {
  return request('/app/followUpConfig/configPageList', {
    method: 'POST',
    data: params,
  });
}

// 查询随访计划详情
export async function getFollowUpPlanDetail(params: { configId: string }) {
  return request('/app/followUpConfig/findConfigById', {
    method: 'POST',
    data: params,
  });
}

// 启用/停用随访计划
export async function toggleFollowUpPlanStatus(data: {
  configId: string;
  currentStatus: string;
}) {
  return request('/app/followUpConfig/stopOrStart', {
    method: 'POST',
    data,
  });
}

// 删除随访计划
export async function deleteFollowUpPlan(data: { id: string }) {
  return request('/app/followUpConfig/delete', {
    method: 'POST',
    data,
  });
}

// 获取我的随访计划列表
export async function getMyFollowUpPlanList() {
  return request('/app/followUpConfig/myConfigList', {
    method: 'POST',
  });
}

// 根据代码查询字典值
export async function queryDictValueByCode(data: { code: string }) {
  return request('/app/casehistory/queryDictValueByCode', {
    method: 'POST',
    data,
  });
}

// 查询标签列表新接口
export async function queryTagListNew() {
  return request('/app/followUpPlan/queryTagListNew', {
    method: 'POST',
  });
}

// 获取统计报告列表
export async function reportPageList(data: {
  startDate: string;
  endDate: string;
  personName?: string;
  current: number;
  pageSize: number;
}) {
  return request('/app/followUpConfig/reportPageList', {
    method: 'POST',
    data,
  });
}

// 根据ID查询问卷详情
export async function queryQuestionDetailById(data: { id: string }) {
  return request('/app/followUpPlan/queryQuestionDetailById', {
    method: 'POST',
    data,
  });
}
