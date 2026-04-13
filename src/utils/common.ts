import { message } from 'antd';
import { getAuthority } from '@/utils/authority';
import fileDownload from 'js-file-download';
import requestReal from 'umi-request';
import dayjs from 'dayjs';
// 加密相关---start--
import { loginRules } from '@/services/AIManager';
import { Base64 } from 'js-base64';
import { aseEncryptFun, rsaEncryptFun } from '@/services/AIManager/rsa';
// 加密相关---end--

const { PROJECT_NAME } = process.env;

// 防抖
export const debounce = (fn: (...args: any[]) => void, delay = 300) => {
  let timer: any = null;
  // 使用...args接收所有传入参数
  return function (...args: any) {
    if (timer) {
      clearTimeout(timer);
    }
    // 使用箭头函数保持this上下文，并将...args传给fn
    timer = setTimeout(() => fn(...args), delay);
  };
};

// 下载文件;
export const downloadTempFull = (data: {
  path: string; // 地址
  fileName?: string; // 导出文件名带格式
  params?: any; // 参数
  methodType?: string; // 请求类型
}): Promise<any> => {
  const { path, params = {}, methodType = 'get', fileName } = data || {};
  const authHeader = {
    Authorization: `accessToken=${getAuthority().accessToken}` || null,
  };
  return new Promise((resolve, reject) => {
    const bp = {
      responseType: 'blob',
      getResponse: true,
      headers: authHeader,
    };
    const pd = { data: params, ...bp };
    const pp = { params, ...bp };
    const pm = methodType === 'post' ? pd : pp;
    const _requestReal = (requestReal as any)[methodType];
    _requestReal(PROJECT_NAME + path, pm)
      .then((res: any) => {
        const { data, response } = res;
        // let fn = '';
        // if (response.headers.has('content-disposition')) {
        //     fn = decodeURIComponent(response.headers.get('content-disposition').split('=')[1]);
        // }

        let fn = fileName || ''; // default fallback name
        const fileType = data.type || 'application/octet-stream'; // default file type

        // Extract file name and file type from headers if available
        if (response.headers.has('content-disposition')) {
          const contentDisposition = response.headers.get('content-disposition');
          const matches = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (matches && matches[1]) {
            fn = decodeURIComponent(matches[1].replace(/['"]/g, ''));
          }
        }

        if (fileType === 'application/json') {
          // 下载报错
          data.text().then((res: any) => {
            const { msg } = JSON.parse(res);
            message.error(msg || '服务器异常');
            reject(msg);
          });
        } else {
          fileDownload(data, fileName || fn);
          resolve('success');
        }
      })
      .catch(() => {
        reject(new Error(`===downloadTempFull===path:${path}）===出错啦 =。=!!`));
      });
  });
};

export const getUrlParams = () => {
  // 获取查询字符串部分，并去掉开头的'?'
  const queryString = window.location.search.substring(1);
  // 创建一个空对象用于存储参数键值对
  const params: any = {};
  // 将查询字符串分割成名值对数组
  queryString.split('&').forEach(pair => {
    if (pair) {
      const parts = pair.split('=');
      const key = decodeURIComponent(parts[0]);
      const value = decodeURIComponent(parts[1] || '');
      // 如果已经存在此键，则转换为数组以便存储多个值
      if (params[key]) {
        if (!Array.isArray(params[key])) {
          params[key] = [params[key]];
        }
        params[key].push(value);
      } else {
        params[key] = value;
      }
    }
  });
  return params;
};

// 格式化文件大小
export const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const _k = k ** i;
  const _bytes = bytes / _k;
  return `${parseFloat(_bytes.toFixed(2))} ${sizes[i]}`;
};

// 判断文件类型本地版
export const isImageFileLocal = (filePath: string) => {
  return (
    filePath?.endsWith('.jpg') ||
    filePath?.endsWith('.JPG') ||
    filePath?.endsWith('.jpeg') ||
    filePath?.endsWith('.JPEG') ||
    filePath?.endsWith('.png') ||
    filePath?.endsWith('.PNG') ||
    filePath?.endsWith('.svg') ||
    filePath?.endsWith('.SVG') ||
    filePath?.endsWith('.bmp') ||
    filePath?.endsWith('.BMP') ||
    filePath?.endsWith('.gif') ||
    filePath?.endsWith('.GIF')
  );
};

// 判断文件类型本地版
export const isPdfFileLocal = (filePath: string) => {
  return filePath?.endsWith('.pdf') || filePath?.endsWith('.PDF');
};

// 判断文件类型
export const isImageFile = (fileType: string) => {
  return (
    fileType === 'image/jpeg' ||
    fileType === 'image/png' ||
    fileType === 'image/svg+xml' ||
    fileType === 'image/bmp' ||
    fileType === 'image/gif'
  );
};

// 判断文件类型
export const isPdfFile = (fileType: string) => {
  // application/pdf
  return fileType === 'application/pdf';
};

export const splitFlowContent = (content: string) => {
  let renderablePart = '';
  let bufferPart = '';

  // 找到最后一个完整标签的位置
  let lastCompleteTagEnd = -1;

  for (let i = 0; i < content.length; i += 1) {
    if (content[i] === '>') {
      lastCompleteTagEnd = i;
    } else if (content[i] === '<' && lastCompleteTagEnd < i) {
      // 遇到新的开始标签，检查是否完整
      const restContent = content.substring(i);
      const nextCloseTag = restContent.indexOf('>');
      if (nextCloseTag === -1) {
        // 标签不完整，从这里开始需要缓冲
        renderablePart = content.substring(0, i);
        bufferPart = content.substring(i);
        break;
      }
    }
  }

  // 如果没有不完整的标签，全部内容都可以渲染
  if (bufferPart === '') {
    renderablePart = content;
  }

  return { renderablePart, bufferPart };
};

export const base64ToFile = (base64: string, fileName: string) => {
  const arr = base64.split(',');
  const mime = arr?.[0]?.match(/:(.*?);/)?.[1];
  const bstr = atob(arr?.[1] || '');
  let n = bstr.length;
  const u8arr = new Uint8Array(n);

  // eslint-disable-next-line
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], fileName, { type: mime });
};

// 因为大模型的markdown的wn，前端手动隐藏div.tab-group 平级的前一个br元素
export const hideBr = () => {
  // 找到所有 class 为 tab-group 的 div 元素
  const tabGroups = document.querySelectorAll('div.tab-group');
  // 遍历每个 tab-group
  tabGroups.forEach(tabGroup => {
    // 获取前一个兄弟元素
    const previousElement: any = tabGroup.previousElementSibling;
    // 检查前一个兄弟元素是否是 br
    if (previousElement && previousElement.tagName === 'BR') {
      // 对这个 br 元素应用样式
      previousElement.style.display = 'none';
    }
  });
};

/**
 * 轮询调用查询接口
 * @param {Function} queryApi - 查询接口函数，需要返回Promise
 * @param {number} interval - 轮询间隔时间，默认2000ms
 * @param {number} maxAttempts - 最大轮询次数，默认不限制
 * @returns {Object} 包含取消轮询方法的对象
 */
export function startPolling(queryApi: () => Promise<any>, interval: number = 2000, maxAttempts: number = Infinity) {
  let pollCount: number = 0;
  let isCancelled: boolean = false;

  // 轮询函数
  const poll = async () => {
    if (isCancelled || pollCount >= maxAttempts) {
      return;
    }

    try {
      pollCount += 1;
      // console.log(`第 ${pollCount} 次轮询查询...`);

      // 调用查询接口
      const result = await queryApi();
      console.log('查询结果:', result);

      // 可以在这里添加结果处理逻辑
      // 例如检查特定条件来决定是否继续轮询
    } catch (error) {
      // console.error('轮询查询失败:', error);
    } finally {
      // 无论成功失败都继续轮询，除非已取消
      if (!isCancelled && pollCount < maxAttempts) {
        setTimeout(poll, interval);
      } else if (pollCount >= maxAttempts) {
        // console.log('已达到最大轮询次数，停止轮询');
      }
    }
  };

  // 开始轮询
  poll();

  // 返回取消方法
  return {
    cancel: () => {
      isCancelled = true;
      console.log('轮询已取消');
    },
  };
}

/**
 * aiManager 列表请求通用方法
 * @param findPageList
 * @param params
 * @returns
 */
export const findPageList = async (getList: any, params: any) => {
  try {
    const { resultCode, resultObject }: any = await getList(params);
    if (resultCode === '0') {
      return {
        data: resultObject.list === undefined ? resultObject || [] : resultObject.list || [],
        success: true,
        total: resultObject.total,
      };
    }
    return { data: [], success: false, total: resultObject.total };
  } catch (error) {
    return { data: [], success: false, total: 0 };
  }
};

type TimeType = 'year' | 'month' | 'date' | 'hour' | 'minute' | 'time';
// 时间格式化——年月日时分秒
export const timeFormat = (time: any, type?: TimeType) => {
  if (!time) return '';
  switch (type) {
    case 'year':
      return dayjs(time).format('YYYY');
    case 'month':
      return dayjs(time).format('YYYY-MM');
    case 'date':
      return dayjs(time).format('YYYY-MM-DD');
    case 'hour':
      return dayjs(time).format('YYYY-MM-DD HH');
    case 'minute':
      return dayjs(time).format('YYYY-MM-DD HH:mm');
    case 'time':
    default:
      return dayjs(time).format('YYYY-MM-DD HH:mm:ss');
  }
};

// 数字格式化——单位转换（万/亿）
export function formatNumberToChineseUnits(num: number, decimal: number = 2) {
  if (num >= 100000000) {
    // 转换为亿单位，保留两位小数
    const result = (num / 100000000).toFixed(decimal);
    // 去除末尾的.00
    return `${result.replace(/\.00$/, '')}亿`;
  }
  // 转换为万单位，保留两位小数
  const result = (num / 10000).toFixed(decimal);
  // 去除末尾的.00
  return `${result.replace(/\.00$/, '')}万`;
}

// 格式化url
export function formatUrl(url: string) {
  if (!url) {
    return '-';
  }
  if (url.startsWith('http')) {
    return url;
  }
  return `https://${url}`;
}

export const initLoginRules = () => {
  loginRules([
    'BASICCENTER_PWD_TRANS_ENCRYPT',
    'BASICCENTER_PHONE_TRANS_ENCRYPTION',
    'BASICCENTER_VERIFICATION_CODE_TRANS_ENCRYPTION',
    'BASICCENTER_SENSITIVE_DATA_TRANS_ENCRYPT',
  ]).then((res: any) => {
    const { resultCode, resultObject } = res || {};
    if (`${resultCode}` === '0' && resultObject) {
      const { params } = resultObject;
      localStorage.setItem('CURRENT_ENCRYPTION', params?.BASICCENTER_PWD_TRANS_ENCRYPT || 'BASE64');
      localStorage.setItem('CURRENT_PHONE_TRANS_ENCRYPTION', params?.BASICCENTER_PHONE_TRANS_ENCRYPTION || 'false');
      localStorage.setItem(
        'CURRENT_VERIFICATION_CODE_TRANS_ENCRYPTION',
        params?.BASICCENTER_VERIFICATION_CODE_TRANS_ENCRYPTION || 'false'
      );
      sessionStorage.setItem(
        'BASICCENTER_SENSITIVE_DATA_TRANS_ENCRYPT',
        params?.BASICCENTER_SENSITIVE_DATA_TRANS_ENCRYPT || 'false'
      );
    }
  });
};

// 密码加密
export const handlePwdEncrypt = (password: string) => {
  const CURRENT_ENCRYPTION = localStorage.getItem('CURRENT_ENCRYPTION') || 'BASE64';
  let _password: string = Base64.encode(password);
  if (CURRENT_ENCRYPTION === 'RSA') {
    _password = rsaEncryptFun(password);
  } else if (CURRENT_ENCRYPTION === 'AES') {
    _password = aseEncryptFun(password);
  }
  return _password;
};
