import React from 'react';
import { HomeFilled, RightOutlined } from '@ant-design/icons';
import MarkdownRenderer from '../../../MarkdownRenderer/MarkdownRenderer';
import './index.less';

export default function Operation(
  {
    onHomeClick
  }: {
    onHomeClick: () => void;
  }
) {
  const OSS_URL = process.env.STATIC_URL;
  return (
    <div className="resident-operation-wrap">
      <div className="nav-bar">
        <HomeFilled className="homeIcon" onClick={onHomeClick}/>
        <RightOutlined className="rightIcon" />
        <div className="text">操作手册</div>
        <RightOutlined className="rightIcon" />
        <div className="active-box">居民端</div>
      </div>

      <div className="right-content-wrap">
        <MarkdownRenderer
          filePath={`${OSS_URL}/optResident.md`}
          className="optResident-markdown"
          showToc={true}
        />
      </div>
    </div>
  );
}
