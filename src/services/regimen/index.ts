/*
 * @Author: Marshall
 * @Date: 2025-08-12 20:29:38
 * @LastEditors: Marshall
 * @LastEditTime: 2025-08-12 20:32:27
 * @Description:
 * @FilePath: /hospital-ai-helper/src/services/regimen/index.ts
 */
import { request } from 'umi';

// 生成四则运算验证码
export function generateAdjustmentPlan(params: any) {
  return request('/app/digital-human/generateAdjustmentPlan', {
    method: 'GET',
    params,
  });
}