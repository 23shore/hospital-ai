/*
 * @Author: Marshall
 * @Date: 2025-07-29 11:00:18
 * @LastEditors: Marshall
 * @LastEditTime: 2025-07-29 11:01:45
 * @Description:
 * @FilePath: /hospital-ai-helper/.umirc.test.ts
 */
import { defineConfig } from 'umi';
// 内网配置
export default defineConfig({
  title: '中医药大模型',
  npmClient: 'yarn',
  base: '/',
  publicPath: '/',
  define: {
    // 接口
    'process.env.PROJECT_NAME': 'https://health-dev.aidjyun.com',

    // 图片/文件前缀
    'process.env.OSS_URL': 'http://192.168.193.42:8080',

    // 环境变量
    'process.env.NODE_ENV': 'test',

    // aiManager 的OSS地址
    'process.env.AI_MANAGER_OSS_URL': 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com',
  },
});
