import React from 'react';
import { HomeFilled, RightOutlined } from '@ant-design/icons';
import MarkdownRenderer from '../../../MarkdownRenderer/MarkdownRenderer';
import './index.less';

export default function Installation(
  {
    onHomeClick
  }: {
    onHomeClick: () => void;
  }
) {
  const OSS_URL = process.env.STATIC_URL;
  return (
    <div className="installation-wrap">
      <div className="nav-bar">
        <HomeFilled className="homeIcon" onClick={onHomeClick}/>
        <RightOutlined className="rightIcon" />
        <div className="active-box">部署手册</div>
      </div>

      <div className="right-content-wrap">
        <MarkdownRenderer
          filePath={`${OSS_URL}/installation.md`}
          className="installation-markdown"
          showToc={true}
        />
      </div>
    </div>
  );
}
