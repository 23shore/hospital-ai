import React from 'react';
import { HomeFilled, RightOutlined } from '@ant-design/icons';
import './index.less';

export default function QuickStart(
  {
    onHomeClick
  }: {
    onHomeClick: () => void;
  }
) {
  const OSS_URL = process.env.STATIC_URL;
  return (
    <div className="quick-start-wrap">
      <div className="nav-bar">
        <HomeFilled className="homeIcon" onClick={onHomeClick}/>
        <RightOutlined className="rightIcon" />
        <div className="active-box">快速入门</div>
      </div>

      <div className="right-content-wrap">
        <div
          className="banner"
          style={{ backgroundImage: `url(${OSS_URL}/startBanner.png)` }}
        >
          <div className="banner-title">从这里开始</div>
          <div className="banner-sub-text">从这里开始，开源平台采用GPL协议</div>
        </div>

        <div className="big-title">
          <span>入门流程</span>
        </div>

        <div className="step-wrap">
          <img
            src={`${OSS_URL}/step.png`}
            className="step-img"
          />
        </div>
        <div className="toc">
          <div className="ul">
            <div className="li">
              <a href=''>入门流程</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
