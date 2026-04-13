import { message } from 'antd';
import './index.less';

import React from 'react';
// import AiDiagnosis from '@/assets/image/aiManager/market/AiDiagnosis.png'; // Ai诊断图标
// import AiDiagnosisBG from '@/assets/image/aiManager/market/AiDiagnosisBG.png'; //  Ai诊断背景
// import MedicalRecordWriting from '@/assets/image/aiManager/market/MedicalRecordWriting.png'; // 病历书写图标
// import MedicalRecordWritingBG from '@/assets/image/aiManager/market/MedicalRecordWritingBG.png'; // 病历书写背景
// import IntelligentPrescriptionReview from '@/assets/image/aiManager/market/IntelligentPrescriptionReview.png'; // 智能审方图标
// import IntelligentPrescriptionReviewBG from '@/assets/image/aiManager/market/IntelligentPrescriptionReviewBG.png'; // 智能审方背景
// import MedicalRecordQualityControl from '@/assets/image/aiManager/market/MedicalRecordQualityControl.png'; // 病历质量控制图标
// import MedicalRecordQualityControlBG from '@/assets/image/aiManager/market/MedicalRecordQualityControlBG.png'; // 病历质量控制背景
// import DigitalHuman from '@/assets/image/aiManager/market/DigitalHuman.png'; // 数字人图标
// import DigitalHumanBG from '@/assets/image/aiManager/market/DigitalHumanBG.png'; // 数字人背景

// const getDataByType = (type: number) => {
//   switch (type) {
//     case 1:
//       return {
//         title: 'AI诊断',
//         content: '辅助医生开具处方，提供用药建议和剂量计算。',
//         icon: AiDiagnosis,
//         bg: AiDiagnosisBG,
//       };
//     case 2:
//       return {
//         title: '病历书写',
//         content: '辅助医生自动生成和结构化电子病历内容。',
//         icon: MedicalRecordWriting,
//         bg: MedicalRecordWritingBG,
//       };
//     case 3:
//       return {
//         title: '智能审方',
//         content: '自动审核处方合理性，检测药物相互作用和禁忌症。',
//         icon: IntelligentPrescriptionReview,
//         bg: IntelligentPrescriptionReviewBG,
//       };
//     case 4:
//       return {
//         title: '病历质控',
//         content: '对病历进行质量检查，确保符合医疗规范和要求。',
//         icon: MedicalRecordQualityControl,
//         bg: MedicalRecordQualityControlBG,
//       };
//     // case '5':
//     //   return {
//     //     title: '健康数字人',
//     //     content: '辅助医生开具处方，提供用药建议和剂量计算。',
//     //     icon: DigitalHuman,
//     //     bg: DigitalHumanBG,
//     //   };
//     default:
//       return {
//         title: '病历书写',
//         content: '辅助医生自动生成和结构化电子病历内容。',
//         icon: AiDiagnosis,
//         bg: AiDiagnosisBG,
//       };
//   }
// };

export default function MarketCard(props: {
  // type: number;
  title: string;
  content: string;
  applyStatus: number;
  onDetailClick: () => void;
  onApplyClick: () => void;
}) {
  const { title, content, applyStatus, onDetailClick, onApplyClick } = props;

  const onApply = () => {
    if (applyStatus === 0) {
      message.warning('您已申请使用，等待审核中');
      return;
    }
    if (applyStatus === 1) {
      message.success('您已开通，无需重复申请');
      return;
    }
    onApplyClick();
  };

  const getStatusText = (applyStatus: number) => {
    if (applyStatus === 0) return '申请中';
    if (applyStatus === 1) return '已开通';
    return '申请使用';
  };

  return (
    // <div className="agent-market-card-wrap" style={{ backgroundImage: `url(${getDataByType(type).bg})` }}>
    <div className="agent-market-card-wrap">
      <div className="agent-market-card-header">
        {/* <img src={getDataByType(type).icon} alt="" /> */}
        <span>{title}</span>
      </div>
      <div className="agent-market-card-content">{content}</div>
      <div className="agent-market-card-footer">
        <div className="agent-market-card-footer-text" onClick={onDetailClick}>
          查看详情
        </div>
        <div className="agent-market-card-footer-text" onClick={onApply}>
          {getStatusText(applyStatus)}
        </div>
      </div>
    </div>
  );
}
