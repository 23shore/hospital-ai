// 深度思考模块(本期2025年08月暂且不上线)
import { getThemeImg } from '@/pages/aiChat/theme';
import React from 'react';
import { Progress } from 'antd';
import { DownOutlined, UpOutlined } from '@ant-design/icons';
import { useModel } from '@/hooks';

import './index.less';

export default function Thinking() {
  // 模型
  const [model] = useModel();

  const themeImg = getThemeImg();

  return (
    <div className={`thinking-wrap ${model}`}>
      <div className="thinking-header">
        <div className="th_left">
          <img
            className="thinking"
            src={themeImg.thinking}
            alt=""
          />
          <div className="thinking-text">已深度思考（用时3s）</div>
          <UpOutlined />
          <DownOutlined />
        </div>

        <div className="th_right">
          <Progress type="circle" percent={50} size={30} />
        </div>
      </div>
      <div className="thinking-content">
        <div>思考的过程123思</div>
        <div>思考的过程123</div>
        <div>思考的过程123</div>
      </div>
    </div>
  );
}
