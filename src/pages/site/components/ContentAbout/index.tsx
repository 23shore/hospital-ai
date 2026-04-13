// 宣传门户-头
import React, { useEffect } from 'react';
import './index.less';

import about from '@/assets/image/site/about/about.png';
import phone from '@/assets/image/site/about/phone.png';

export default function Index() {
  useEffect(() => {}, []);

  return (
    <div className="contentAboutWrap">
      <div className="firstParty">
        <img
          alt=""
          src={about}
        />
      </div>
      <div className="secondParty">
        <div className="title">联系我们，了解更多</div>
        <a
          href="tel:400-8282057"
          className="phone"
        >
          <img
            alt=""
            src={phone}
          />
          400-8282057
        </a>
        <div className="desc">技术支持提供方：南京浩鲸健康科技有限公司</div>
      </div>
    </div>
  );
}
