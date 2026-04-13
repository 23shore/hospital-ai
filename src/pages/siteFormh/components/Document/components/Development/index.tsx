import React from 'react';
import { HomeFilled, RightOutlined } from '@ant-design/icons';
import MarkdownRenderer from '../../../MarkdownRenderer/MarkdownRenderer';
import './index.less';

export default function Development(
  {
    onHomeClick
  }: {
    onHomeClick: () => void;
  }
) {
  const OSS_URL = process.env.STATIC_URL;
  return (
    <div className="development-wrap">
      <div className="nav-bar">
        <HomeFilled className="homeIcon" onClick={onHomeClick}/>
        <RightOutlined className="rightIcon" />
        <div className="active-box">开发手册</div>
      </div>

      <div className="right-content-wrap">
        <MarkdownRenderer
          filePath={`${OSS_URL}/development.md`}
          className="development-markdown"
          showToc={true}
        />
      </div>
    </div>
  );
}
