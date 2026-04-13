import { defineConfig } from 'umi';
// let ip = 'http://13852207740.gnway.cc';
let ip = 'https://lcdp-test.aidjyun.com';
// let ip = 'https://ai.njucm.edu.cn';
// let ip = 'http://192.168.0.65:8000'; // 建军
// let ip = 'http://192.168.0.79:8000'; // 王峰
// let ip = 'http://192.168.0.81:8000'; // 守阳
// let ip = 'http://192.168.0.50:8000'; // 帆总

export default defineConfig({
  title: '中医药大模型',
  favicons: [
    // 此时将指向 `/favicon.png` ，确保你的项目含有 `public/favicon.png`
    '/favicon.png',
  ],
  headScripts: [
    'https://res.wx.qq.com/open/js/jweixin-1.6.0.js',
  ],
  npmClient: 'yarn',
  esbuildMinifyIIFE: true, // 解决esbuild helpers冲突问题
  plugins: [
    '@umijs/plugins/dist/dva',
    '@umijs/plugins/dist/initial-state',
    '@umijs/plugins/dist/model',
    '@umijs/plugins/dist/request',
  ],
  initialState: {},
  model: {},
  dva: {},
  request: {},
  define: {
    'process.env.ip': 'https://collect-test.aidjyun.com/',

    // 图片/文件前缀
    'process.env.OSS_URL': 'http://192.168.193.42:8080',

    // 环境变量
    'process.env.NODE_ENV': 'development',

    // 系统地址
    'process.env.SYSTEM_URL': 'https://collect-test.aidjyun.com/admin/#/login',

    // 静态文件地址-门户
    'process.env.STATIC_URL': 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com/images/hospital-app/siteFormh',

    // aiManager 的OSS地址
    'process.env.AI_MANAGER_OSS_URL': 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com',
  },
  https: {
    key: './cert/aidjyun.com.key',
    cert: './cert/aidjyun.com.pem',
    http2: false, // 禁用HTTP/2，解决流式接口问题
  },
  // PostCSS配置 - 移动端适配
  extraPostCSSPlugins: [
    require('postcss-pxtorem')({
      rootValue: 16, // 1920px设计稿基准，1rem = 16px (clientWidth / 120)
      unitPrecision: 5, // 保留小数位数
      propList: ['*'], // 需要转换的属性，*表示所有
      selectorBlackList: [], // 忽略的选择器
      replace: true, // 是否替换原来的值
      mediaQuery: false, // 是否转换媒体查询中的px
      minPixelValue: 2, // 最小转换的px值
      exclude: function (file: string) {
        // 排除 node_modules
        if (/node_modules/i.test(file)) {
          return true;
        }
        // 排除 siteFormh 下的 loginModal 文件
        if (/siteFormh.*loginModal/i.test(file)) {
          return true;
        }
        if (/siteFormh.*Captcha/i.test(file)) {
          return true;
        }
        // 只对 siteFormh 目录下的文件进行转换
        return !/siteFormh/i.test(file);
      },
    }),
  ],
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
