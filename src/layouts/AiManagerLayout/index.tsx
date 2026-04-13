import React from 'react';
import { Outlet, useLocation } from 'umi';
import { ConfigProvider, Layout } from 'antd';
import zhCN from 'antd/locale/zh_CN';
// 默认语言为 en-US，所以如果需要使用其他语言，推荐在入口文件全局设置 locale
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import HeaderBar from '@/layouts/AiManagerLayout/HeaderBar';
import Menus from '@/layouts/AiManagerLayout/Menus';
import PageShell from '@/layouts/AiManagerLayout/PageShell';
import './index.less';

dayjs.locale('zh-cn');
const { Header, Sider, Content } = Layout;

const BasicLayout = () => {
  const location: any = useLocation();

  return (
    <ConfigProvider locale={zhCN}>
      <Layout className="ai-manager-page">
        <Header className="ai-manager-page-header">
          <HeaderBar />
        </Header>
        <Layout className="ai-manager-page-content">
          <Sider width="118px">
            <Menus />
          </Sider>
          <Content className="ai-manager-page-content-content">
            <PageShell title={location?.state?.name || '智能体管理平台'}><Outlet /></PageShell>
          </Content>
        </Layout>
      </Layout>

    </ConfigProvider>
  );
};
export default BasicLayout;
