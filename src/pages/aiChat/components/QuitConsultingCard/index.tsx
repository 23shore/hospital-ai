import './index.less';

import React from 'react';
import { getThemeImg } from '@/pages/aiChat/theme';

export default function QuitConsultingCard({ model, onClick }: { model: string; onClick: () => void }) {
  const themeImg = getThemeImg();
  return (
    <div
      className={`quick-consulting-card ${model}`}
      onClick={onClick}
    >
      <div className="quick-ai-room-header">
        <img src={themeImg.doorConsult} alt="" />
        <div>AI诊室</div>
      </div>
      <div className="quick-ai-room-content">24小时守护、深度问询、精准回答</div>
    </div>
  );
}
