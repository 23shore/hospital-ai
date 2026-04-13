// 体验中心
import React, { useState } from 'react';
import './index.less';

export default function Index({}: {}) {
  const OSS_URL = process.env.STATIC_URL;

  return (
    <div className="experience-wrap">
      <div
        className="block-wrap"
        style={{ backgroundImage: `url(${OSS_URL}/t_bg1.png)` }}
      >
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="big-title">
                <span>小杏仁居民小程序</span>
              </div>
              <div className="sub-text">扫码即用，中医智慧随时享</div>
              <div className="qr-code">
                <img
                  src={`${OSS_URL}/minWeapp.png`}
                  className="qr-code-img"
                />
                <div className="text">扫码进入</div>
              </div>
            </div>
            <img
              src={`${OSS_URL}/tImg_1.png`}
              className="img"
            />
          </div>
        </div>
      </div>
      <div
        className="block-wrap"
        style={{ backgroundImage: `url(${OSS_URL}/t_bg2.png)` }}
      >
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="big-title">
                <span>小杏仁医生端</span>
              </div>
              <div className="sub-text">下载app，中医智慧随时带</div>
              <div className="qr-flex">
                {/* <div className="qr-code">
                  <img
                    src={`${OSS_URL}/tImg_5.png`}
                    className="qr-code-img"
                  />
                  <div className="text">IOS</div>
                </div> */}
                <div className="qr-code">
                  <img
                    src={`${OSS_URL}/android.png`}
                    className="qr-code-img"
                  />
                  <div className="text">Android</div>
                </div>
              </div>
            </div>
            <img
              src={`${OSS_URL}/tImg_2.png`}
              className="img"
            />
          </div>
        </div>
      </div>
      <div
        className="block-wrap"
        style={{ backgroundImage: `url(${OSS_URL}/t_bg1.png)` }}
      >
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="big-title">
                <span>中医健康数字人</span>
              </div>
              <div className="sub-text">智能管理，健康无忧更省心</div>
            </div>
            <img
              src={`${OSS_URL}/tImg_3.png`}
              className="img"
            />
          </div>
        </div>
      </div>
      <div
        className="block-wrap"
        style={{ backgroundImage: `url(${OSS_URL}/t_bg3.png)` }}
      >
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="big-title">
                <span>智慧中医药服务平台</span>
              </div>
              <div className="sub-text">管理后台，高效操作更省心</div>
              <div className="bth-wrap" onClick={()=>{
                window.open('https://ai.njucm.edu.cn/admin/#/login');
              }}>
                <div>进入系统</div>
                <img
                  src={`${OSS_URL}/jiantou.png`}
                  className="arrow-img"
                />
              </div>
            </div>
            <img
              src={`${OSS_URL}/tImg_4.png`}
              className="img"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
