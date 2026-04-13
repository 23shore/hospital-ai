// AI默认顶部提示文案
import { getThemeImg } from '@/pages/aiChat/theme';
import React from 'react';
import UserAvatar from '@/components/UserAvatar';
import { useModel } from '@/hooks';
import kybg from '@/assets/image/AIChat/kybg.png';

import './index.less';

export default function AiHeader(props: {
  llmType?: string;
  title: string;
  content: string | React.ReactNode;
  subContent?: string;
}) {
  const { llmType, title, content, subContent } = props;
  const [model] = useModel();
  const themeImg = getThemeImg();

  return (
    <div className={`aiHeaderContainer ${model}`}>
      {llmType === 'keep_life' && <img src={kybg} className="kybg" alt="" />}
      <div className="aicAvatar">
        <UserAvatar src={themeImg.robotAvatar} size={56} />
        <div className="aicTitle">{title}</div>
      </div>
      <div className="aicContent">
        <div className="aicContentText">{content}</div>
        {subContent && <div className="aicSubContentText">{subContent}</div>}
      </div>
    </div>
  );
}
