import { useLocation, history } from 'umi';
import DefaultLayout from './DefaultLayout';
import FollowUpLayout from './FollowUpLayout';
import React, { useEffect } from 'react';
import { getAllFollowUpPaths } from '@/constants/routes';
import VersionModal from '@/components/VersionModal';
import AiManagerLayout from './AiManagerLayout';

const LayoutIndex = () => {
  // 获取当前路由路径
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === '/') {
      history.replace('/aiChat?model=lingShan');
    }
  }, []);

  // 判断是否要使用随访管理专用布局
  const useFollowUpLayout = () => {
    const followUpPaths = getAllFollowUpPaths();
    return followUpPaths.some(path => location.pathname.indexOf(path) > -1);
  };

  // 判断是否要单独显示页面
  const openDefaultPage = () => {
    const pathList = ['/aiChat', '/home', '/site', '/regimen', '/siteFormh', '/aiTest', '/ezgen', '/report', '/mirrorH5', '/zte'];
    return pathList.some(item => location.pathname.indexOf(item) > -1);
  };

  // 判断AiManager页面
  const openAiManagerPage = () => {
    const pathList = ['/aiManager'];
    return pathList.some(item => location.pathname.indexOf(item) > -1);
  };

  const loginPage = () => {
    const pathList = ['/login'];
    return pathList.some(item => location.pathname.indexOf(item) > -1);
  };

  if (useFollowUpLayout()) {
    return (
      <div>
        <VersionModal />
        <FollowUpLayout />
      </div>
    );
  }

  if (openDefaultPage()) {
    return <DefaultLayout />;
  }

  if (openAiManagerPage()) {
    return <AiManagerLayout />;
  }

  if (loginPage()) {
    return (
      <div>
        <VersionModal />
        <DefaultLayout />
      </div>
    );
  }

  return <div />;
};

export default LayoutIndex;
