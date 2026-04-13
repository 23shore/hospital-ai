/*
 * @Author: Marshall
 * @Date: 2025-07-29 09:47:11
 * @LastEditors: Marshall
 * @LastEditTime: 2025-07-29 09:49:11
 * @Description:
 * @FilePath: /hospital-ai-helper/src/pages/home/index.tsx
 */
import React, { useEffect } from 'react';
import { history } from 'umi';
import './index.less';

const OSS_URL = 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com/images/hospital-app/admin';

export default function Home() {
  useEffect(() => { }, []);

  // 跳转ai对话
  const goChat = (model: string) => {
    const url = `/aiChat?model=${model}`;
    history.push(url);
  };

  return (
    <div className="home-page">
      {/* <div className="logo-wrap">
        <div className="main-center">
          <img src={`${OSS_URL}/logo.png`} className="logo" alt="" />
        </div>
      </div>
      <div className="main-center">
        <div className="box-wrap">
          <div className="fixed-innner">
            <img src={`${OSS_URL}/img1.png`} className="left-img" alt="" />
            <div className="right-btn-wrap">
              <div className="main-title-wrap" onClick={() => goChat('lingShan')}>
                <div className="big-title">
                  灵山中医大模型 <span className="blue-text">小杏仁</span>
                </div>
                <div className="sub-title">
                  <div className="small-text">构建中医数字基因，数智融合创未来</div>
                </div>
                <div className="link">
                  查看网页版
                  <img src={`${OSS_URL}/jiantou.png`} className="jiantou-img" alt="" />
                </div>
              </div>
              <div className="main-title-wrap" onClick={() => goChat('suShan')}>
                <div className="big-title">
                  素山中药大模型 <span className="blue-text">智思体</span>
                </div>
                <div className="sub-title">
                  <div className="small-text">重构未来中药学知识体系</div>
                </div>

                <div className="link">
                  查看网页版
                  <img src={`${OSS_URL}/jiantou.png`} className="jiantou-img" alt="" />
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      <div className="footer-wrap">
        <div>
          版权所有© 南京浩鲸健康科技有限公司 网站备案号：苏ICP备2026014274号
        </div>
        <div>技术支持提供方： 南京浩鲸健康科技有限公司</div>
      </div> */}
    </div>
  );
}
