// 宣传门户首页
import React, { useEffect, useState } from 'react';
// import { message } from 'antd';
import Header from '@/pages/site/components/Header';
import Footer from '@/pages/site/components/Footer';
import ScaleContainer from 'react-screen-scale-tool';
import ContentProduct from '@/pages/site/components/ContentProduct';
import ContentShow from '@/pages/site/components/ContentShow';
import ContentAbout from '@/pages/site/components/ContentAbout';
import FormModal from './components/FormModal';

import './index.less';

export default function Index() {
  const [curIndex, setCurIndex] = useState<number>(0);

  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    document.title = '中医药宣传门户';
  }, []);

  // useEffect(() => {
  //   if (curIndex === 1) {
  //     message.info('王总：如果此时没有登录，需要弹登录窗口，具体看需求');
  //   }
  // }, [curIndex]);

  return (
    <>
      <ScaleContainer
        width={1920}
        height={1080}
        style={{ overflowX: 'hidden' }}
        scaleMode="width"
      >
        <div className="sitePage">
          <Header
            curIndex={curIndex}
            setCurIndex={(index: number) => setCurIndex(index)}
            onLogin={() => setVisible(true)}
          />
          <div className="content">
            {curIndex === 0 && <ContentProduct />}
            {curIndex === 1 && <ContentShow />}
            {curIndex === 2 && <ContentAbout />}
          </div>
          <Footer />
        </div>
      </ScaleContainer>
      <FormModal
        visible={visible}
        onClose={() => setVisible(false)}
      />
    </>
  );
}
