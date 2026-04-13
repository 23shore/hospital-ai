// 头部
import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { message, Tooltip } from 'antd';
import './index.less';

export default forwardRef(function Index(
  {
    curIndex,
    setCurIndex,
    onLogin,
  }: {
    curIndex: number;
    setCurIndex: (index: number) => void;
    onLogin: () => void;
  },
  ref: any,
) {
  const OSS_URL = process.env.STATIC_URL;

  const [menuList, setMenuList] = useState<{ name: string; index: number }[]>([
    {
      name: '首页',
      index: 0,
    },
    {
      name: '方案能力',
      index: 1,
    },
    {
      name: '体验中心',
      index: 2,
    },
    {
      name: '文档中心',
      index: 3,
    },
    {
      name: '关于我们',
      index: 4,
    },
  ]);

  const [mobile, setMobile] = useState<string>('');

  // 获取用户信息
  useEffect(() => {
    getUserInfo();
  }, []);

  const getUserInfo = () => {
    const userInfo = localStorage.getItem('siteFormh');
    const mobile = userInfo ? JSON.parse(userInfo)?.mobile : '';
    const mobileStr = mobile.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
    setMobile(mobileStr);
  };

  useImperativeHandle(ref, () => ({
    //  就是暴露给父组件的方法
    getUserInfo,
  }));

  return (
    <div className="header-wrap">
      <div className="main-container">
        <div className="left-wrap">
          <img
            src={`${OSS_URL}/logo.png`}
            className="logo"
          />
          <div className="title">智慧中医药服务平台（开源版）</div>
        </div>
        <div className="right-wrap">
          <div className="menu-list">
            {menuList.map((item, index) => {
              return (
                <div
                  className={`menu-item ${index === curIndex ? 'active' : ''}`}
                  key={index}
                  onClick={() => {
                    setCurIndex(item.index);
                    // 将页面滚动条滚动到顶部
                    window.scrollTo(0, 0);
                  }}
                >
                  {item.name}
                </div>
              );
            })}
          </div>
          <div className='user-right-wrap'>
            {mobile ? (
              <Tooltip
                title={mobile}
                placement="right"
              >
                <img
                  src={`${OSS_URL}/user_icon.png`}
                  className="user-avatar"
                />
              </Tooltip>
            ) : (
              <img
                src={`${OSS_URL}/user_icon.png`}
                className="user-avatar"
                onClick={onLogin}
              />
            )}
            {mobile &&  <div className='logout-text' onClick={()=>{
              localStorage.removeItem('siteFormh');
              message.success('退出登录')
              setTimeout(()=>{
                window.location.reload();
              },1000)
            }}>退出</div>}
          </div>
        </div>
      </div>
    </div>
  );
});
