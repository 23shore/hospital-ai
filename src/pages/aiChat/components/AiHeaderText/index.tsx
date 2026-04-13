// AI默认顶部提示文案
import { getThemeImg } from '@/pages/aiChat/theme';
import React from 'react';
import UserAvatar from '@/components/UserAvatar';
import { useModel } from '@/hooks';

import './index.less';

export default function AiHeader(props: { title: string; content: string }) {
  const { title, content } = props;
  const [model] = useModel();
  const themeImg = getThemeImg();

  return (
    <div className={`aiHeaderTextContainer ${model}`}>
      <div className="aicAvatar">
        <UserAvatar src={themeImg.robotAvatar} size={56} />
        <div className="aicTitle">{title}</div>
      </div>
      <div className="aicContent">
        <div className="aicContentText">{content}</div>
      </div>
    </div>
  );
}
