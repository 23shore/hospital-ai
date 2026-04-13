import { Button } from 'antd';
import { useSearchParams, history } from 'umi';
import './index.less';

const Tip = () => {
  const [searchParams] = useSearchParams();
  const personId = searchParams.get("personId") || "";
  const startDate = searchParams.get("startDate") || "";

  // 返回首页
  const handleGoHome = () => {
    history.replace('/followup');
  };

  // 查看随访报告（进入详情页）
  const handleViewReport = () => {
    history.replace(`/followup/detail?personId=${personId}&startDate=${startDate}`);
  };

  return <div className="page-tip">
    <div className="tip-content">
      <img src={require('@/assets/image/followup/tip_bg.png')} alt="tip" />
      <div className="tip-text">随访完成</div>
      <div className="follow-up-result-tips">使用微信扫描下方二维码查看个人报告</div>
      <div className="follow-up-result-qrcode">
        <img src={sessionStorage.getItem('qrcodeUrl') || ''} alt="二维码" />
      </div>
      <div className="tip-content-btns">
        <Button className="tip-content-btn" onClick={handleGoHome}>
          返回首页
        </Button>
        <Button className="tip-content-btn" onClick={handleViewReport}>
          查看随访报告
        </Button>
      </div>
    </div>
  </div>;
};

export default Tip;