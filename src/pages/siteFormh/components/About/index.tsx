// 关于我们
import React, { useRef, useEffect } from 'react';
import './index.less';
import mp4 from '@/assets/image/site/product/mp4.mp4';

export default function Index() {
  const OSS_URL = process.env.STATIC_URL;
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // 使用setTimeout确保组件完全挂载后再初始化视频
    const timer = setTimeout(() => {
      const video = videoRef.current;
      if (video) {
        // 重置视频状态并手动触发加载
        video.currentTime = 0;
        video.load();
      }
    }, 100);

    // 清理函数
    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="about-wrap">
      <div className="banner-wrap">
        <div className="banner-item">
          <div
            className="banner-content"
            style={{ backgroundImage: `url(${OSS_URL}/banner_5.png)` }}
          ></div>
        </div>
      </div>
      <div
        className="block-wrap-1"
        style={{ backgroundImage: `url(${OSS_URL}/bl_bg2.png)` }}
      >
        <div className="big-title">
          <span>平台简介</span>
        </div>
        <div className="main-center">
          <img src={`${OSS_URL}/vsImg.png`} className='vs-img'/>
          {/* <video
            ref={videoRef}
            width="562"
            height="321"
            controls
            muted
            autoPlay
            className='video'
          >
            <source
              src={mp4}
              type="video/mp4"
            />
          </video> */}
          <div className="text">
            智慧中医药服务平台是紧扣国家战略需要和产业发展需求，瞄准”人工智能+中医药“发展前沿，由南京中医药大学省级人工智能学院、江苏省智慧中医药健康服务工程研究中心、和国家规划布局重点软件企业浩鲸云计算科技股份有限公司等研发出品的智慧中医药服务平台，该平台基于权威中医知识库，打造中医药垂直领域大模型，全面覆盖中医诊疗、药物研发及健康管理等全场景，全面驱动智慧中医药服务平台面向医院/基层医疗机构/康养机构、医师/护士/药师、居民/患者，提供从预防、保健、诊断、治疗到康复的全流程数智化服务。
          </div>
        </div>
      </div>
      <div
        className="block-wrap-2"
        style={{ backgroundImage: `url(${OSS_URL}/ab_bg.png)` }}
      >
        <div className="big-title">
          <span>主要参与单位</span>
        </div>
        <div className="sub-title">排名不分先后</div>
        <div className="main-center">
          <div className="flex-box">
            <div className="name">
              <img
                src={`${OSS_URL}/dot.png`}
                className="dot"
              />
              南京中医药大学省级人工智能学院
            </div>
            <div className="name">
              <img
                src={`${OSS_URL}/dot.png`}
                className="dot"
              />
              江苏省智慧中医药健康服务工程研究中心
            </div>
            <div className="name">
              <img
                src={`${OSS_URL}/dot.png`}
                className="dot"
              />
              中国中医药信息学会人工智能分会
            </div>
            <div className="name">
              <img
                src={`${OSS_URL}/dot.png`}
                className="dot"
              />
              中国中医药信息学会健康大数据分会
            </div>
            <div className="name">
              <img
                src={`${OSS_URL}/dot.png`}
                className="dot"
              />
              中国中医药信息学会信息教育分会
            </div>
            <div className="name">
              <img
                src={`${OSS_URL}/dot.png`}
                className="dot"
              />
              江苏省人工智能学会
            </div>
            <div className="name">
              <img
                src={`${OSS_URL}/dot.png`}
                className="dot"
              />
              浩鲸云计算科技股份有限公司
            </div>
            <div className="name">......</div>
          </div>
        </div>
      </div>
    </div>
  );
}
