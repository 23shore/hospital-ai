// 宣传门户-头
import React, { useEffect } from 'react';
import './index.less';
// import qrCode from '@/assets/image/site/qrCode.png';

export default function Index() {
  useEffect(() => {}, []);

  return (
    <div className="footerWrap">
      <div className="fMain">
        <div className="left">
          <div>技术支持：南京浩鲸健康科技有限公司</div>
          <div>
            服务热线：
            <a
              href="tel:400-8282057"
              className="phone"
            >
              400-8282057
            </a>
          </div>
          <div>ICP备案号：苏ICP备19043177号</div>
          {/* <div>©2019-2024 aidjyun.com 江苏强基云计算科技有限公司版权所有</div> */}
        </div>
        <div className="right">
          {/* <img
            alt=""
            src={qrCode}
          />
          <div>微信公众号</div> */}
        </div>
      </div>
    </div>
  );
}
