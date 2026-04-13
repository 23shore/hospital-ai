// 主题色资源
import { getThemeImg } from '@/pages/aiChat/theme';
import React from 'react';

export default function LeftSider() {
  const themeImg = getThemeImg();

  return (
    <div
      className="page-left"
      style={{
        backgroundImage: `url(${themeImg.leftBg})`,
      }}
    >
      <div className="robot-wrap">
        <img className="left-robot-text" src={themeImg.leftRobotText} alt="" />
        <img className="left-robot" src={themeImg.leftRobot} alt="" />
      </div>
    </div>
  );
}
