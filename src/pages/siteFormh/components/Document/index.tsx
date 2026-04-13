// 文档中心
import React, { useState ,useImperativeHandle,forwardRef} from 'react';
import { Menu } from 'antd';
import { HomeOutlined ,UpOutlined,DownOutlined} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import './index.less';

// 快速入门
import QuickStart from './components/QuickStart';
// 部署手册
import Installation from './components/Installation';
// 开发手册
import Development from './components/Development';
// 操作手册-居民端
import OperationForResident from './components/OperationForResident';
// 操作手册-医生端
import OperationForDoctor from './components/OperationForDoctor';
// 操作手册-管理端
import OperationForAdmin from './components/OperationForAdmin';

// FAQ-部署
import FaqForDeployment from './components/FaqForDeployment';
// FAQ-技术
import FaqForTechnical from './components/FaqForTechnical';
// FAQ-产品
import FaqForProduct from './components/FaqForProduct';


export default forwardRef(function Index({ onLogin }: { onLogin: () => void },ref:any) {
  const [selectedKey, setSelectedKey] = useState('quick-start');

  // 菜单配置
  const menuItems: MenuProps['items'] = [
    {
      key: 'quick-start',
      label: '快速入门',
    },
    {
      key: 'installation',
      label: '部署手册',
    },
    {
      key: 'development',
      label: '开发手册',
    },
    {
      key: 'operation',
      label: '操作手册',
      children: [
        {
          key: 'resident',
          label: '居民端',
        },
        {
          key: 'doctor',
          label: '医生端',
        },
        {
          key: 'admin',
          label: '管理端',
        },
      ],
    },
    {
      key: 'faq',
      label: 'FAQ',
      children: [
        {
          key: 'deployment',
          label: '部署FAQ',
        },
        {
          key: 'technical',
          label: '技术FAQ',
        },
        // {
        //   key: 'product',
        //   label: '产品FAQ',
        // },
      ],
    },
   
    
  
  ];

  // 渲染内容组件
  const renderContent = () => {
    switch (selectedKey) {
      case 'quick-start':
        return <QuickStart onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      case 'installation':
        return <Installation onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      case 'development':
        return <Development onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      case 'resident':
        return <OperationForResident onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      case 'doctor':
        return <OperationForDoctor onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      case 'admin':
        return <OperationForAdmin onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      case 'deployment':
        return <FaqForDeployment onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      case 'technical':
        return <FaqForTechnical onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      case 'product':
        return <FaqForProduct onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
      default:
        return <QuickStart onHomeClick={()=>{
          setSelectedKey('quick-start');
        }}/>;
    }
  };

  // 菜单点击处理
  const handleMenuClick: MenuProps['onClick'] = (e) => {
    // 判断是否登录
    const userInfo = localStorage.getItem('siteFormh');
    if (e.key !== 'quick-start' && !userInfo) {
      //  弹出登录弹窗
      onLogin();
      // 将key放进缓存
      localStorage.setItem('documentKey', e.key);
      return;
    }
    setSelectedKey(e.key);
    // 将页面滚动条滚到顶部
    window.scrollTo(0, 0);
  };

  useImperativeHandle(ref, () => ({
    // 就是暴露给父组件的方法
    openKey,
  }));
  const openKey = (key: string) => {
    setSelectedKey(key);
    // 清空缓存
    localStorage.removeItem('documentKey');
    // 将页面滚动条滚到顶部
    window.scrollTo(0, 0);

  };
  return (
    <div className="document-wrap">
      <div className="document-container">
        {/* 侧边栏 */}
        <div className="document-sidebar">
          <div className="sidebar-menu">
            <Menu
              mode="inline"
              selectedKeys={[selectedKey]}
              defaultOpenKeys={['getting-started']}
              items={menuItems}
              onClick={handleMenuClick}
              expandIcon={({ isOpen }) => (
                <span className={`custom-expand-icon`}>
                  {isOpen ? <UpOutlined /> : <DownOutlined />}
                </span>
              )}
            />
          </div>
        </div>
        {/* 内容区域 */}
        <div className="document-content">
          <div className="content-wrapper">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
})
