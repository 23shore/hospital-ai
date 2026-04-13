import { request } from 'umi';

// 文件上传
export function uploadFile(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return request('/app/file/upload', {
    method: 'POST',
    data: formData,
  });
}

// 获取上报id
export function healthCheck(data: any) {
  return request('/app/digital-human/healthCheck', {
    method: 'GET',
    params: data,
  });
}

// 舌头分析
export function tongueImageCheck(data: any) {
  return request('/app/digital-human/tongueImageCheck', {
    method: 'POST',
    data,
  });
}

// 舌头分析
export function tongueImageCheckBayes(data: any) {
  return request('/app/digital-human/tongueImageCheckBayes', {
    method: 'POST',
    data,
  });
}

// 面部分析阿里云
export function facialImageCheckAliyun(data: any) {
  return request('/app/digital-human/facialImageCheckAliyun', {
    method: 'POST',
    data,
  });
}

// 舌头分析阿里云
export function tongueImageCheckAliyun(data: any) {
  return request('/app/digital-human/tongueImageCheckAliyun', {
    method: 'POST',
    data,
  });
}

// 面部分析
export function faceImageCheck(data: any) {
  return request('/app/digital-human/facialImageCheck', {
    method: 'POST',
    data,
  });
}

// 获取自测问卷
export function getQuestion(data: any) {
  return request('/app/digital-human/getQuestion', {
    method: 'GET',
    params: data,
  });
}

// 提交自测问卷
export function submitQuestion(data: any) {
  return request('/app/digital-human/submit', {
    method: 'POST',
    data,
  });
}

// 提交自测问卷
export function finalAnalysis(params: any) {
  return request('/app/digital-human/finalAnalysis', {
    method: 'GET',
    params,
  });
}

// 自测详情
export const bodyCheckDetail = (params: any) => {
  return request('/app/digital-human/bodyCheckDetail', {
    method: 'GET',
    params,
  });
};

// 体质调理
export const generateAdjustmentPlan = (params: any) => {
  return request('/app/digital-human/generateAdjustmentPlan', {
    method: 'GET',
    params,
  });
};

// 舌诊+面相使用样例接口
export const tongueFacialSample = (data: any) => {
  return request('/app/digital-human/tongueFacialSample', {
    method: 'POST',
    data,
  });
};
// 录音使用样例接口
export const voiceSample = (data: any) => {
  return request('/app/digital-human/voiceSample', {
    method: 'POST',
    data,
  });
};
