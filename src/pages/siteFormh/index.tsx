import React, { useRef, useEffect, useState } from 'react';
import './index.less';

// 头部
import Header from './components/Header';
// 首页
import Home from './components/Home';
// 方案能力
import Solution from './components/Solution';
// 体验中心
import Experience from './components/Experience';
// 文档中心
import Document from './components/Document';
// 关于我们
import About from './components/About';
// 底部
import Footer from './components/Footer';

// 登录弹窗
import LoginModal from './components/loginModal';

export default function SiteFormh() {
  // 当前导航索引
  const [curIndex, setCurIndex] = useState<number>(0);
  // 登录弹窗是否显示
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    document.title = '智慧中医药服务平台（开源版）';
  }, []);

  const headerRef = useRef<any>(null);
  const documentRef = useRef<any>(null);
  return (
    <>
      <div className="site-formh-page">
        {/* 头部导航 */}
        <Header
          ref={headerRef}
          curIndex={curIndex}
          setCurIndex={setCurIndex}
          onLogin={() => setVisible(true)}
        />

        {/* 首页 */}
        {curIndex === 0 && <Home />}

        {/* 方案能力 */}
        {curIndex === 1 && <Solution />}

        {/* 体验中心 */}
        {curIndex === 2 && <Experience />}

        {/* 文档中心 */}
        {curIndex === 3 && (
          <Document
            ref={documentRef}
            onLogin={() => setVisible(true)}
          />
        )}

        {/* 关于我们 */}
        {curIndex === 4 && <About />}

        {/* 底部 */}
        <Footer />
      </div>
      {/* 登录弹窗 */}
      <LoginModal
        visible={visible}
        onClose={() => setVisible(false)}
        onLoginSuccess={() => {
          headerRef.current?.getUserInfo();
          documentRef.current?.openKey(localStorage.getItem('documentKey') || 'quick-start');
        }}
      />
    </>
  );
}
