/* eslint-disable quote-props */
/* eslint-disable no-plusplus */
/* eslint-disable operator-assignment */
/* eslint-disable no-else-return */
// 随访模块路由配置
export const FOLLOWUP_ROUTES = {
  ROOT: '/followup',
  DETAIL: '/followup/detail',
  HEART: '/followup/heart',
  TONGUE: '/followup/tongue',
  QUESTION: '/followup/question/home',
  STATICS: '/followup/statics',
  BLOOD: '/followup/blood',
  FAT: '/followup/fat',
  ANSWER: '/followup/question/answer02',
} as const;

// 随访模块导航标题映射
export const FOLLOWUP_NAV_TITLES: Record<string, string> = {
  [FOLLOWUP_ROUTES.DETAIL]: '详情',
  [FOLLOWUP_ROUTES.HEART]: '心电',
  [FOLLOWUP_ROUTES.TONGUE]: '舌象',
  [FOLLOWUP_ROUTES.QUESTION]: '问诊信息',
  [FOLLOWUP_ROUTES.STATICS]: '随访统计',
  [FOLLOWUP_ROUTES.BLOOD]: '血压',
  [FOLLOWUP_ROUTES.FAT]: '体脂',
  [FOLLOWUP_ROUTES.ANSWER]: '问诊信息',
};

// taskType与路由的映射关系

export const TASK_TYPE_ROUTE_MAP: Record<string, string> = {
  '1': FOLLOWUP_ROUTES.QUESTION, // 问卷
  '5': FOLLOWUP_ROUTES.TONGUE, // 舌象
  '6': FOLLOWUP_ROUTES.HEART, // 心电
  '7': FOLLOWUP_ROUTES.BLOOD, // 血压
  '8': FOLLOWUP_ROUTES.FAT, // 体脂
};

// 获取所有随访路由
export const getAllFollowUpPaths = (): string[] => {
  return Object.values(FOLLOWUP_ROUTES);
};

// 根据路径获取导航标题
export const getNavTitleByPath = (pathname: string): string => {
  const route = Object.keys(FOLLOWUP_NAV_TITLES).find(path => pathname.indexOf(path) > -1);
  return route ? FOLLOWUP_NAV_TITLES[route] : '随访';
};

/**
 * 根据当前页面URL推断当前taskType，并在任务列表中按方向（前进/后退）找到“下一个不同类型”的路由
 * 内部从 sessionStorage 和 URL 参数中读取依赖数据
 * @param direction 'forward' | 'backward' 前进或后退，默认为 'forward'
 * @returns 跳转URL或null
 */
export const getNextRouteByTaskType = (direction: 'forward' | 'backward' = 'forward'): string | null => {
  try {
    // 解析URL参数
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    const params = new URLSearchParams(search);
    const personId = params.get('personId') || '';
    const planId = params.get('planId') || '';
    let startDate = params.get('startDate') || '';

    if (!startDate) {
      const now = new Date();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      startDate = `${now.getFullYear()}-${mm}-${dd}`;
    }

    // 从URL推断当前taskType
    let currentTaskType: string | null = null;
    if (pathname.includes(FOLLOWUP_ROUTES.QUESTION)) currentTaskType = '1';
    else if (pathname.includes(FOLLOWUP_ROUTES.TONGUE)) currentTaskType = '5';
    else if (pathname.includes(FOLLOWUP_ROUTES.HEART)) currentTaskType = '6';
    else if (pathname.includes(FOLLOWUP_ROUTES.BLOOD)) currentTaskType = '7';
    else if (pathname.includes(FOLLOWUP_ROUTES.FAT)) currentTaskType = '8';

    if (!currentTaskType) return null;

    // 读取任务列表
    const rawTaskList = sessionStorage.getItem('followup_taskList');
    const taskList: any[] = rawTaskList ? JSON.parse(rawTaskList) : [];
    if (!Array.isArray(taskList) || taskList.length === 0) return null;

    // 计算起始索引：方向为前进时，从当前类型最后一次出现位置+1开始；后退时，从当前类型第一次出现位置-1开始
    let startIndex = -1;
    if (direction === 'forward') {
      for (let i = 0; i < taskList.length; i++)
        if (taskList[i]?.taskType === currentTaskType) {
          startIndex = i;
        }
      startIndex = startIndex + 1; // 从最后一次出现的下一个位置开始
      // 向后查找第一个不同类型
      for (let i = startIndex; i < taskList.length; i++) {
        const t = taskList[i];
        if (t && t.taskType !== currentTaskType) {
          const url = buildRouteUrl(t, personId, planId, startDate);
          if (url) return url;
        }
      }
    } else {
      for (let i = 0; i < taskList.length; i++) {
        if (taskList[i]?.taskType === currentTaskType) {
          startIndex = i;
          break;
        }
      }
      startIndex = startIndex - 1; // 从第一次出现的前一个位置开始
      // 向前查找第一个不同类型
      for (let i = startIndex; i >= 0; i--) {
        const t = taskList[i];
        if (t && t.taskType !== currentTaskType) {
          const url = buildRouteUrl(t, personId, planId, startDate);
          if (url) return url;
        }
      }
    }

    return null;
  } catch (err) {
    return null;
  }
};

// 根据任务与公共参数生成路由
const buildRouteUrl = (task: any, personId: string, planId: string, startDate: string): string | null => {
  const route = TASK_TYPE_ROUTE_MAP[task?.taskType as string];
  if (!route) return null;
  const baseUrl = `${route}?personId=${personId}&planId=${planId}&startDate=${startDate}`;
  switch (task?.taskType) {
    case '1':
      return baseUrl;
    case '5':
    case '6':
    case '7':
    case '8':
      return `${baseUrl}&instId=${task?.instId || ''}`;
    default:
      return baseUrl;
  }
};

/**
 * 获取指定taskType对应的路由
 * @param taskType taskType
 * @param personId 患者ID
 * @param planId 计划ID
 * @param startDate 开始日期
 * @param instId 实例ID
 * @returns 跳转URL或null
 */
export const getRouteByTaskType = (
  taskType: string,
  personId: string,
  planId: string,
  startDate: string,
  instId?: string
): string | null => {
  const route = TASK_TYPE_ROUTE_MAP[taskType];

  if (!route) {
    return null;
  }

  const baseUrl = `${route}?personId=${personId}&planId=${planId}&startDate=${startDate}`;

  // 根据不同的taskType添加特定的参数
  switch (taskType) {
    case '1': // 问卷
      return `${baseUrl}`;
    case '5': // 舌象
    case '6': // 心电
    case '7': // 血压
    case '8': // 体脂
      return instId ? `${baseUrl}&instId=${instId}` : baseUrl;
    default:
      return baseUrl;
  }
};

export const hasNextRoute = (direction: 'forward' | 'backward' = 'forward'): boolean => {
  try {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    // 从URL推断当前taskType
    let currentTaskType: string | null = null;
    if (pathname.includes(FOLLOWUP_ROUTES.QUESTION)) currentTaskType = '1';
    else if (pathname.includes(FOLLOWUP_ROUTES.TONGUE)) currentTaskType = '5';
    else if (pathname.includes(FOLLOWUP_ROUTES.HEART)) currentTaskType = '6';
    else if (pathname.includes(FOLLOWUP_ROUTES.BLOOD)) currentTaskType = '7';
    else if (pathname.includes(FOLLOWUP_ROUTES.FAT)) currentTaskType = '8';

    if (!currentTaskType) return false;

    // 读取任务列表
    const rawTaskList = sessionStorage.getItem('followup_taskList');
    const taskList: any[] = rawTaskList ? JSON.parse(rawTaskList) : [];
    if (!Array.isArray(taskList) || taskList.length === 0) return false;

    if (direction === 'forward') {
      // 找到当前类型最后一次出现位置，向后找是否存在不同类型
      let lastIndex = -1;
      for (let i = 0; i < taskList.length; i++)
        if (taskList[i]?.taskType === currentTaskType) {
          lastIndex = i;
        }
      for (let i = lastIndex + 1; i < taskList.length; i++) {
        if (taskList[i] && taskList[i].taskType !== currentTaskType) {
          return true;
        }
      }
      return false;
    } else {
      // 找到当前类型第一次出现位置，向前找是否存在不同类型
      let firstIndex = -1;
      for (let i = 0; i < taskList.length; i++) {
        if (taskList[i]?.taskType === currentTaskType) {
          firstIndex = i;
          break;
        }
      }
      for (let i = firstIndex - 1; i >= 0; i--) {
        if (taskList[i] && taskList[i].taskType !== currentTaskType) {
          return true;
        }
      }
      return false;
    }
  } catch (e) {
    return false;
  }
};

/*
使用示例：

// 从 URL 与 sessionStorage('followup_taskList') 自动取参，
// 获取“下一个不同taskType”的路由并跳转
import { history } from 'umi';
import { getNextRouteByTaskType, getRouteByTaskType } from '@/constants/routes';

const handleNextStep = () => {
  const url = getNextRouteByTaskType();
  if (url) history.replace(url);
};

// 直接根据某个 taskType 生成路由（需要显式传参）
const tongueUrl = getRouteByTaskType(
  '5', // 舌象
  '123', // personId
  '456', // planId
  '2024-01-01', // startDate
  '1270930852527886336' // instId
);
*/
