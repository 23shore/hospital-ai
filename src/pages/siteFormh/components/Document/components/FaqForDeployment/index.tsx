import React from 'react';
import { HomeFilled, RightOutlined } from '@ant-design/icons';
import MarkdownRenderer from '../../../MarkdownRenderer/MarkdownRenderer';
import './index.less';

export default function Faq(
  {
    onHomeClick
  }: {
    onHomeClick: () => void;
  }
) {
  const OSS_URL = process.env.STATIC_URL;
  return (
    <div className="faq-wrap">
      <div className="nav-bar">
        <HomeFilled className="homeIcon" onClick={onHomeClick} />
        <RightOutlined className="rightIcon" />
        <div className="text">FAQ</div>
        <RightOutlined className="rightIcon" />
        <div className="active-box">部署FAQ</div>
      </div>

      <div className="right-content-wrap">
        <MarkdownRenderer
          filePath={`${OSS_URL}/deploymentFAQ.md`}
          className="deploymentFAQ-markdown"
          showToc={true}
        />
      </div>
    </div>
  );
}
