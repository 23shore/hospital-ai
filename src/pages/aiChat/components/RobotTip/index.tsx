import './index.less';

// 主题色资源
import { getThemeImg } from '@/pages/aiChat/theme';
import React from 'react';
import { useModel } from '@/hooks';

export default function FooterTip({ text = '有什么问题都可以问我哟，我会尽力帮您解答！' }: { text?: string }) {
  const [model] = useModel();

  const themeImg = getThemeImg();

  return (
    <div className={`robot-tip ${model}`}>
      <img className="chatRobot" src={themeImg.chatRobot} alt="" />
      <span>{text}</span>
    </div>
  );
}
