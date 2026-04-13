/*
 * @Author: Marshall Wang wang.minhua3@iwhalecloud.com
 * @Date: 2025-11-18 09:25:06
 * @LastEditors: Marshall Wang wang.minhua3@iwhalecloud.com
 * @LastEditTime: 2025-11-19 09:26:59
 * @FilePath: /hospital-ai-helper/src/services/mirrorH5/index.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/* eslint-disable */
import { request } from 'umi';

// 获取调理方案markdown内容
export function getRecommendPlansWithTag(data: any) {
  return request('/app/digital-human/recommendPlansWithTag', {
    method: 'POST',
    data,
  });
}

// 获取体质自测报告详情
export function getBodyCheckReportDetail(params: any) {
  return request('/app/digital-human/bodyCheckReportDetail', {
    method: 'GET',
    params,
  });
}

// 获取调理方案生成状态
export function getRecommendPlansStatus(data: any) {
  return request('/app/digital-human/getRecommendPlansStatus', {
    method: 'POST',
    data,
  });
}

// 根据ID查询问卷详情
export async function queryQuestionDetailById(data: { reportId: string; questionnaireId: string }) {
  return request('/app/followUpPerson/queryQuestionDetailByQuestionnaireId', {
    method: 'POST',
    data,
  });
}

// 提交问卷答案
export async function handleQuestionSubmit(data: { reportId: string; questionnaireId: string; optionList: any[] }) {
  return request('/app/followUpPerson/saveMirrorAnswerInfo', {
    method: 'POST',
    data,
  });
}

// 根据微信授权code获取用户信息
export async function getUserInfoByCode(data: { code: string }) {
  return request('/app/wechat/h5AuthCallback', {
    method: 'POST',
    data,
  });
}
// 根据ID查询问卷详情
export async function queryQuestionDetailByQuestionnaireIdTg(data: { personId: string; questionnaireId: string }) {
  return request('/app/followUpPerson/queryQuestionDetailByQuestionnaireIdTg', {
    method: 'GET',
    params: data,
  });
}

// 提交问卷答案
export async function saveMirrorAnswerInfoTg(data: { personId: string; questionnaireId: string; optionList: any[] }) {
  return request('/app/followUpPerson/saveMirrorAnswerInfoTg', {
    method: 'POST',
    data,
  });
}

// 获取商品详情
export async function getGoodDetail(data: { id: string }) {
  return request('/app/digital-human/getHealthProductDetail', {
    method: 'POST',
    data,
  });
}
// 提交问卷答案
export async function healthViewDetailV2(data: { reportId: string}) {
  return request('/app/digital-human/healthViewDetailV2', {
    method: 'GET',
    params: data,
  });
}