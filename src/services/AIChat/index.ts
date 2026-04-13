import { request } from 'umi';

// 历史对话
export function getLargeModelHisQuestion(data: any) {
  return request('/app/largeModel/getLargeModelHisQuestion', {
    method: 'POST',
    data,
  });
}

// 对话记录详情
export function getLargeModelQuestion(data: any) {
  return request('/app/largeModel/getLargeModelQuestion', {
    method: 'POST',
    data,
  });
}

// 获取链接地址
export function queryExternalSysLink(data: any) {
  return request('/app/lingXiModel/queryExternalSysLink', {
    method: 'POST',
    data,
  });
}

// 获取表单
export function completionsNoStream(data: any) {
  return request('/app/ai-chat/proxy/completionsNoStream', {
    method: 'POST',
    data,
  });
}

// 编辑历史对话名称
export function update(data: any) {
  return request('/app/largeModel/update', {
    method: 'POST',
    data,
  });
}

// 删除历史对话
export function onDelete(data: any) {
  return request('/app/largeModel/delete', {
    method: 'POST',
    data,
  });
}

// 获取进度
export function searchProcess(data: any) {
  return request('/app/ai-chat/proxy/searchProcess', {
    method: 'POST',
    data,
  });
}

// 上传文件(多文件上传)
export function uploadForPc(file: File[]) {
  const formData = new FormData();
  file.forEach((item) => {
    formData.append('file', item);
  });
  return request('/app/file/uploadForPc', {
    method: 'POST',
    data: formData,
  });
}

// 文件预览时用
export function getFileById(params: any) {
  return request('/app/file/getFileById', {
    method: 'GET',
    params,
  });
}

// 上传病历文件
export function uploadMedicalRecord(files: File[]) {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });
  return request('/app/ai-medical-record/upload-medical-record', {
    method: 'POST',
    data: formData,
  });
}

// 发送消息到模型诊室
export function sendMessageToModelRoom(data: { sessionId: string; question: string; llmType: string }) {
  return request('/app/modelReviewPre/chatModelRoom', {
    method: 'POST',
    data,
  });
}

// 下载PDF文件
export function downloadPdf(sessionId: string) {
  return request('/app/modelReviewPre/downloadPdf', {
    method: 'POST',
    data: { messageId: sessionId },
    responseType: 'blob', // 指定响应类型为blob
  });
}

// 获取分析报告
export function getAnalysisReport(sessionId: string) {
  return request('/app/ai-medical-record/analysis-report', {
    method: 'POST',
    data: { messageId: sessionId },
  });
}

// 获取可复制的建议
export function getCopyableSuggestion(sessionId: string) {
  return request('/app/ai-medical-record/generate-copyable-suggestion', {
    method: 'POST',
    data: { messageId: sessionId },
  });
}

// 添加知识问答与AI诊室关联关系
export function addKnowledgeClinicRelation(data: any) {
  return request('/app/ai-chat/proxy/addKnowledgeClinicRelation', {
    method: 'POST',
    data,
  });
}

// 根据知识问答的messageId获取会话问答消息
export function getLargeModelQuestionByMessageId(data: any) {
  return request('/app/largeModel/getLargeModelQuestionByMessageId', {
    method: 'POST',
    data,
  });
}

// 根据模块类型的llmType获取对应样例数据
export function getSampleDataByLLMType(data: any) {
  return request('/app/ai-chat/proxy/selectSampleDataByLLMType', {
    method: 'POST',
    data,
  });
}

// 获取方剂列表
export function getPrescriptionList(data: any) {
  return request('/app/herbPrescription/queryList', {
    method: 'POST',
    data,
  });
}

// 录音分析
export const auscultationCheck = (data: any) => {
  return request('/app/digital-human/auscultationCheck', {
    method: 'POST',
    data,
  });
};

// 查询自测报告
export const getHealthChecks = (data: any) => {
  return request('/app/digital-human/getHealthChecks', {
    method: 'POST',
    data,
  });
};

// 删除自测报告
export const delReport = (params: any) => {
  return request('/app/digital-human/delReport', {
    method: 'GET',
    params,
  });
};

// 判断是否有就医意向
export const checkMedicalIntention = (data: any) => {
  return request('/app/largeModel/checkMedicalIntention', {
    method: 'POST',
    data,
  });
};
