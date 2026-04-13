import { defineConfig } from 'umi';
// let ip = 'http://13852207740.gnway.cc';
let ip = 'https://lcdp-test.aidjyun.com';
// let ip = 'https://ai.njucm.edu.cn';
// let ip = 'http://192.168.0.65:8000'; // 建军
// let ip = 'http://192.168.0.79:8000'; // 王峰
// let ip = 'http://192.168.0.50:8000'; // 帆总

export default defineConfig({
  title: '中医药大模型',
  npmClient: 'yarn',
  base: '/',
  publicPath: '/',
  define: {
    'process.env.ip': 'https://lcdp-test.aidjyun.com',

    // 图片/文件前缀
    'process.env.OSS_URL': 'http://192.168.193.42:8080',

    // 环境变量
    'process.env.NODE_ENV': 'development',

    // 系统地址
    'process.env.SYSTEM_URL': 'https://tcm.aidjyun.com/admin/#/login',

    // 静态文件地址-门户
    'process.env.STATIC_URL': 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com/images/hospital-app/siteFormh',

    // aiManager 的OSS地址
    'process.env.AI_MANAGER_OSS_URL': 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com',
  },
  proxy: {
    '/app': {
      changeOrigin: true,
      target: ip,
      pathRewrite: { '^/app': '/app' },
      timeout: 0, // 禁用超时，支持长连接
      proxyTimeout: 0, // 禁用代理超时
      onProxyRes: function (proxyRes, req, res) {
        // 处理流式响应
        if (req.url?.includes('/completions')) {
          proxyRes.headers['connection'] = 'keep-alive';
          proxyRes.headers['cache-control'] = 'no-cache';
        }
      },
    },
    '/oauth': {
      changeOrigin: true,
      target: ip,
      pathRewrite: { '^/oauth': '/oauth' },
    },
    '/agent_info': {
      changeOrigin: true,
      target: ip,
      pathRewrite: { '^/agent_info': '/agent_info' },
    },
  },
});
