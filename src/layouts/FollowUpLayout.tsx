import React, { useEffect, useState, createContext, useContext } from 'react';
import { Outlet, useLocation, history } from 'umi';
import { ConfigProvider, Avatar, Spin, Modal } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  LeftOutlined,
  QrcodeOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import './FollowUpLayout.less';
import bgImage from '@/assets/image/followup/bg_1024.png';
import { logOutForPad, autoLogin } from '@/utils/login';
import vConsoleManager from '@/utils/vconsole';
import { FOLLOWUP_ROUTES, getNavTitleByPath } from '@/constants/routes';
import { getWxQrcode } from '@/services/followup';

dayjs.locale('zh-cn');

// 创建登录状态上下文
interface UserInfo {
  name?: string;
  department?: string;
  [key: string]: any;
}

interface LoginContextType {
  isLoggedIn: boolean;
  userInfo: UserInfo | null;
  loginLoading: boolean;
}

const LoginContext = createContext<LoginContextType>({
  isLoggedIn: false,
  userInfo: null,
  loginLoading: true,
});

// 导出context hook
export const useLoginContext = () => useContext(LoginContext);

const FollowUpLayout: React.FC = () => {
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [loginLoading, setLoginLoading] = useState(true);
  const [qrcodeUrl, setQrcodeUrl] = useState<string | null>(null);
  const [qrcodeModalVisible, setQrcodeModalVisible] = useState(false);

  // 判断是否为根路径
  const isRootPath = location.pathname === FOLLOWUP_ROUTES.ROOT;

  // 退出登录
  const handleLogout = () => {
    // setIsLoggedIn(false);
    // setUserInfo(null);
    // sessionStorage.removeItem('userInfo');
    logOutForPad();
  };

  // 返回按钮处理
  const handleGoBack = () => {
    window.history.back();
  };

  // 获取URL参数
  const getUrlParams = () => {
    const urlParams = new URLSearchParams(location.search);
    return {
      mobile: urlParams.get('mobile') || '',
    };
  };

  // 自动登录
  const performAutoLogin = async () => {
    const { mobile } = getUrlParams();

    if (!mobile) {
      console.warn('未找到mobile参数，无法自动登录');
      setLoginLoading(false);
      return;
    }

    try {
      const loginSuccess = await autoLogin(mobile);

      if (loginSuccess) {
        getQrcode();
        // 从sessionStorage获取用户信息
        const savedUserInfo = sessionStorage.getItem('userInfo');
        if (savedUserInfo) {
          try {
            const parsedUserInfo = JSON.parse(savedUserInfo);
            setUserInfo(parsedUserInfo);
          } catch (error) {
            console.error('解析用户信息失败:', error);
          }
        }
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error('自动登录异常1:', JSON.stringify(error));
      setIsLoggedIn(false);
    } finally {
      setLoginLoading(false);
    }
  };

  // 检查本地登录状态
  const checkLocalLogin = () => {
    const savedUserInfo = sessionStorage.getItem('userInfo');
    if (savedUserInfo) {
      try {
        const parsedUserInfo = JSON.parse(savedUserInfo);
        setUserInfo(parsedUserInfo);
        setIsLoggedIn(true);
        setLoginLoading(false);
        return true;
      } catch (error) {
        console.error('解析本地用户信息失败:', error);
        sessionStorage.removeItem('userInfo');
      }
    }
    return false;
  };

  useEffect(() => {
    // 先检查本地登录状态，如果没有再尝试自动登录
    if (!checkLocalLogin()) {
      performAutoLogin();
    }
  }, []);

  const getQrcode = async () => {
    try {
      const response = await getWxQrcode();
      if (response.resultCode === '0') {
        setQrcodeUrl(response.resultObject);
        sessionStorage.setItem('qrcodeUrl', response.resultObject);
      } else {
        console.error('获取二维码失败:', response.message);
      }
    } catch (error) {
      console.error('获取二维码异常:', error);
    }
  };

  const handleQrcodeClose = () => {
    setQrcodeModalVisible(false);
    setQrcodeUrl(null);
  };

  useEffect(() => {
    // 初始化VConsole
    const vConsoleInstance = vConsoleManager.init();

    // 清理函数
    return () => {
      if (vConsoleInstance) {
        vConsoleManager.destroy();
      }
    };
  }, []);

  // 登录状态上下文值
  const contextValue: LoginContextType = {
    isLoggedIn,
    userInfo,
    loginLoading,
  };

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#FF6767',
        },
      }}
    >
      <LoginContext.Provider value={contextValue}>
        <div
          className="follow-up-layout"
          style={{
            backgroundImage: `url(${bgImage})`,
          }}
        >
          {/* 根据路径显示不同的导航 */}
          {isRootPath ? (
            // 根路径显示用户信息header
            <div className="follow-up-header">
              <div className="follow-up-header-left">
                <Avatar size={36} icon={<UserOutlined />} />
                <span>
                  {userInfo?.staffBasicInfo?.personName || '游客'}（
                  {userInfo?.staffBasicInfo?.deptName || '未知科室'}）
                </span>
              </div>
              <div className="follow-up-header-right">
                <div
                  className="follow-up-header-btn"
                  onClick={() => {
                    history?.push('/followup/plan');
                  }}
                >
                  <FileTextOutlined />
                  <span>随访计划</span>
                </div>
                <div
                  className="follow-up-header-btn"
                  onClick={() => {
                    getQrcode();
                    setQrcodeModalVisible(true);
                  }}
                >
                  <QrcodeOutlined />
                  <span>二维码</span>
                </div>
                <div className="follow-up-header-btn" onClick={handleLogout}>
                  <LogoutOutlined />
                  <span>退出账号</span>
                </div>
              </div>
            </div>
          ) : (
            // 其他路径显示nav导航
            <div className="follow-up-nav">
              <div className="follow-up-nav-left" onClick={handleGoBack}>
                <LeftOutlined />
                <span>返回</span>
              </div>
              {getNavTitleByPath(location.pathname)}
            </div>
          )}

          {/* 内容区域 */}
          <div className="follow-up-content">
            {loginLoading ? (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '200px',
                }}
              >
                <Spin size="large" tip="登录中..." />
              </div>
            ) : isLoggedIn ? (
              <Outlet />
            ) : (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '200px',
                  flexDirection: 'column',
                }}
              >
                <div style={{ fontSize: '16px', color: '#666' }}>
                  登录失败，请检查URL参数或联系管理员
                </div>
              </div>
            )}
          </div>
        </div>
        <Modal
          title="微信扫码"
          open={qrcodeModalVisible}
          onCancel={handleQrcodeClose}
          footer={null}
          width={340}
        >
          {qrcodeUrl ? (
            <img
              src={qrcodeUrl}
              alt="微信扫码"
              style={{ width: '100%', height: 'auto' }}
            />
          ) : (
            <p>加载中...</p>
          )}
        </Modal>
      </LoginContext.Provider>
    </ConfigProvider>
  );
};

export default FollowUpLayout;
