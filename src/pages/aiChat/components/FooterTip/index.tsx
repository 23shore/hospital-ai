import './index.less';
import React from 'react';

export default function FooterTip() {
  return (
    <div className="chat-footer-wrap">
      {/* <div className="logo-group">
        <img className="logo" src={logotHealth} alt="" />
        <img className="logo" src={logoWhale} alt="" />
      </div> */}
      <div className="footer-tip">
        版权所有© 南京浩鲸健康科技有限公司 网站备案号：苏ICP备2026014274号
      </div>
      <div className="footer-tip">
        技术支持：南京浩鲸健康科技有限公司
      </div>
    </div>
  );
}
