// 宣传门户-头
import React, { useEffect } from 'react';
import { history } from 'umi';
import './index.less';

import img1 from '@/assets/image/site/show/img1.png';
import img2 from '@/assets/image/site/show/img2.png';
import img3 from '@/assets/image/site/show/img3.png';
import img4 from '@/assets/image/site/show/img4.png';
// import appIos from '@/assets/image/site/show/appIos.png';
import appAndroid from '@/assets/image/site/show/appAndroid.png';
import minWeapp from '@/assets/image/site/show/minWeapp.png';

export default function Index() {
  useEffect(() => {}, []);

  const goSysLogin = () => {
    window.open(process.env.SYSTEM_URL, '_blank');
  };

  // 跳转ai对话
  const goChat = (model: string) => {
    const url = `/aiChat?model=${model}`;
    history.push(url);
  };

  return (
    <div className="contentShowWrap">
      <div className="firstParty">
        <div className="content">
          <div className="left">
            <div className="title">小杏仁app端</div>
            <div className="desc">下载App，中医智慧随身带</div>
            <div className="twoCol">
              {/* <div>
                <img
                  alt=""
                  src={appIos}
                />
                <div>iOS</div>
              </div> */}
              <div>
                <img
                  alt=""
                  src={appAndroid}
                />
                <div>Android</div>
              </div>
            </div>
          </div>
          <div className="right">
            <img
              alt=""
              src={img1}
            />
          </div>
        </div>
      </div>
      <div className="secondParty">
        <div className="content">
          <div className="left">
            <div className="title">小杏仁小程序</div>
            <div className="desc">扫码即用，中医智慧随时享</div>
            <div className="twoCol">
              <div>
                <img
                  alt=""
                  src={minWeapp}
                />
                <div>扫码进入</div>
              </div>
            </div>
          </div>
          <div className="right">
            <img
              alt=""
              src={img2}
            />
          </div>
        </div>
      </div>
      <div className="thirdParty">
        <div className="content">
          <div className="left">
            <div className="title">中医药智慧服务平台</div>
            <div className="desc">管理后台，高效操作更省心</div>
            <div
              className="btn"
              onClick={goSysLogin}
            >
              进入系统 →
            </div>
          </div>
          <div className="right">
            <img
              alt=""
              src={img3}
            />
          </div>
        </div>
      </div>
      <div className="fourthParty">
        <div className="content">
          <div className="left">
            <div className="item">
              <div className="title">
                灵山大模型 <span>小杏仁</span>
              </div>
              <div className="desc">构建中医数字基因，数智融合创未来</div>
              <div
                className="btn"
                onClick={() => goChat('lingShan')}
              >
                进入系统 →
              </div>
            </div>
            <div className="item">
              <div className="title">
                素山大模型 <span>智思体</span>
              </div>
              <div className="desc">重构未来中药学知识体系</div>
              <div
                className="btn"
                onClick={() => goChat('suShan')}
              >
                进入系统 →
              </div>
            </div>
          </div>
          <div className="right">
            <img
              alt=""
              src={img4}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
