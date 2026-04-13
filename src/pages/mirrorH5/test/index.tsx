import React, { useEffect, useState } from 'react';
import NavBar from './components/NavBar';
import './index.less';
import Camera from './components/Camera';
// import request from 'umi-request';
import AskQuestion from '../components/askQuestion';

// 微信JS-SDK类型声明
declare global {
  interface Window {
    wx: any;
  }
}

const Test = () => {
  // 1: 舌诊 2: 面诊 3: 问诊
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [personId, setPersonId] = useState<string>('');
  const [reportId, setReportId] = useState<string>('');

  useEffect(() => {
    // 从URL参数获取personId
    const urlParams = new URLSearchParams(window.location.search);
    const personIdFromUrl = urlParams.get('personId');

    if (personIdFromUrl) {
      setPersonId(personIdFromUrl);
      // 调用healthCheck获取reportId
      fetchReportId(personIdFromUrl);
    } else {
      console.error('未从URL中获取到personId');
    }
  }, []);

  // 获取reportId
  const fetchReportId = async (personId: string) => {
    try {
      const { healthCheck } = await import('@/services/selfTest');
      const res = await healthCheck({ personId, deviceSource: 'mobile' });
      console.log('healthCheck返回:', res);

      if (res?.resultCode === '0' && res?.resultObject) {
        setReportId(res.resultObject);
      } else {
        console.error('获取reportId失败:', res?.resultMsg);
      }
    } catch (error) {
      console.error('获取reportId异常:', error);
    }
  };

  return (
    <div className="test-page">
      <NavBar currentStep={currentStep} />
      <div className="test-page-content">
        {currentStep === 1 || currentStep === 2 ? (
          <Camera currentStep={currentStep} setCurrentStep={setCurrentStep} personId={personId} reportId={reportId} />
        ) : (
          <div className="test-ask-container">
            <AskQuestion personId={personId} reportId={reportId} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Test;
