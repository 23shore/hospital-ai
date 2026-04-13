import './index.less';
import successImage from '@/assets/image/mirrorH5/submit-success.png';
import React, { useEffect } from 'react';

export default function QuestionSuccess() {
  useEffect(() => {
    document.title = '问卷提交成功';
  }, []);
  return (
    <div className="questionSuccessContainer">
      <div className="successImage">
        <img src={successImage} alt="success" />
      </div>
      <div className="title">感谢您的用心填写</div>
      <div className="subTitle">您的参与对我们至关重要。 获奖名单正在路上，请耐心等待好消息。</div>
    </div>
  );
}
