// 宣传门户-头
import React from 'react';
import './index.less';
// import logo from '@/assets/image/site/logo.png';
import hosLogo from '@/assets/image/site/hosLogo.png';
import user from '@/assets/image/site/user.png';

export default function Index({
  curIndex,
  setCurIndex,
  onLogin,
}: {
  curIndex: number;
  setCurIndex: (index: number) => void;
  onLogin: () => void;
}) {
  return (
    <div className="headerWrap">
      <div className="logos">
        <img
          alt=""
          className="hosLogo"
          src={hosLogo}
        />
        {/* <img
          alt=""
          className="logo"
          src={logo}
        /> */}
      </div>

      <div className="menus">
        <div
          className={curIndex === 0 ? 'active' : ''}
          onClick={() => setCurIndex(0)}
        >
          产品介绍
        </div>
        <div
          className={curIndex === 1 ? 'active' : ''}
          onClick={() => setCurIndex(1)}
        >
          产品演示
        </div>
        <div
          className={curIndex === 2 ? 'active' : ''}
          onClick={() => setCurIndex(2)}
        >
          关于我们
        </div>
        <div onClick={onLogin}>登录</div>
        <img
          alt=""
          src={user}
          onClick={onLogin}
        />
      </div>
    </div>
  );
}
