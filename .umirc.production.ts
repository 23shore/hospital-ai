/*
 * @Author: Marshall
 * @Date: 2025-12-11 22:43:04
 * @LastEditors: Marshall
 * @LastEditTime: 2025-12-11 22:55:20
 * @Description:
 * @FilePath: /hospital-ai-helper/.umirc.production.ts
 */
import { defineConfig } from 'umi';
// 内网配置
export default defineConfig({
  title: '中医药大模型',
  npmClient: 'yarn',
  base: '/',
  publicPath: '/',
  esbuildMinifyIIFE: true, // 解决esbuild helpers冲突问题
  define: {
    // 接口
    'process.env.PROJECT_NAME': 'https://collect-uat.aidjyun.com/',

    // 图片/文件前缀
    'process.env.OSS_URL': 'https://collect-uat.aidjyun.com/',

    // 环境变量
    'process.env.NODE_ENV': 'production',

    // 系统地址
    'process.env.SYSTEM_URL': 'https://collect-uat.aidjyun.com/admin/#/login',

    // 静态文件地址-门户
    'process.env.STATIC_URL': 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com/images/hospital-app/siteFormh',

    // aiManager 的OSS地址
    'process.env.AI_MANAGER_OSS_URL': 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com',
  },
});
