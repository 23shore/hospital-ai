import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'umi';
import { Avatar, Button, Dropdown, message, Modal } from 'antd';
import { clearAuthority, getAuthority } from '@/utils/authorityAiManager';
import { logoutByResidents } from '@/services/AIManager';
import './index.less';

// 登录
import LoginDialog from '@/pages/aiManager/components/LoginDialog';

// 素材
import logo from '@/assets/image/aiManager/logo.png';
import loginOut from '@/assets/image/aiManager/login_out.png';
import msg from '@/assets/image/aiManager/msg.png';
import user from '@/assets/image/aiManager/user.png';

export default function Index() {
  const [searchParams, setSearchParams] = useSearchParams();
  // 显示登录
  const [showLogin, setShowLogin] = useState<boolean>(false);


  // 监听主题切换
  useEffect(() => {
    if (searchParams.get('showLogin') === '1') {
      setShowLogin(true);
    } else {
      setShowLogin(false);
    }
  }, [searchParams.get('showLogin')]);

  const onMsg = () => {
    message.success('TODO:消息');
  };


  // 退出登录
  const logOut = () => {
    Modal.confirm({
      title: '退出提示',
      content: '确定退出吗?',
      onOk: async () => {
        localStorage.clear();
        logoutByResidents({}).finally(() => {
          clearAuthority();
          setShowLogin(true);
        });
      },
    });
  };

  return (
    <div className="header-bar-wrap">
      <div className="sysLogo">
        <img alt="" src={logo} />
        <div>智能体管理平台</div>
      </div>
      <div className="options">
        <img className="msg" alt="" src={msg} onClick={onMsg} />
        <img className="login-out" alt="" src={loginOut} onClick={logOut} />
        {getAuthority().cookie ? (
          <Dropdown
            menu={{
              items: [
                {
                  key: '1',
                  label: getAuthority()?.userName,
                  onClick: logOut,
                },
              ],
            }}
          >
            <Avatar size={30} src={user} />
          </Dropdown>
        ) : (
          <Button
            type="link"
            onClick={() => setShowLogin(true)}
          >
            登录
          </Button>
        )}
      </div>

      {/* 登录1 */}
      {
        showLogin &&
        <LoginDialog
          onClose={() => {
            setShowLogin(false);
            if (searchParams.get('showLogin') === '1') {
              searchParams.delete('showLogin');
              setSearchParams(searchParams);
            }
          }}
        />
      }
    </div>
  );
}
