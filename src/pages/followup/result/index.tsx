import { useEffect } from "react";
import './index.less'
import { Button } from "antd";

const FollowUpResult = () => {
  return <div className="follow-up-result">
    <div className="follow-up-result-img"></div>
    <div className="follow-up-result-info">随访完成</div>
    <div className="follow-up-result-tips">使用微信扫描下方二维码查看个人报告</div>
    <div className="follow-up-result-qrcode">
      <img src={sessionStorage.getItem('qrcodeUrl') || ''} alt="二维码" />
    </div>
    <div className="follow-up-result-btns">
        <Button className="btn-back" type="default">返回</Button>
        <Button className="btn-report" type="primary">查看随访报告</Button>
    </div>
  </div>;
};

export default FollowUpResult;