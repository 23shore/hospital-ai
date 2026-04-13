import React, { useEffect, useState } from 'react';
import pingheImage from '@/assets/image/mirrorH5/corporeity-pinghe.png';
import qixuImage from '@/assets/image/mirrorH5/corporeity-qixu.png';
import yangxuImage from '@/assets/image/mirrorH5/corporeity-yangxu.png';
import yingxuImage from '@/assets/image/mirrorH5/corporeity-yingxu.png';
import tanshiImage from '@/assets/image/mirrorH5/corporeity-tanshi.png';
import shireImage from '@/assets/image/mirrorH5/corporeity-shire.png';
import xueyuImage from '@/assets/image/mirrorH5/corporeity-xueyu.png';
import qiyuImage from '@/assets/image/mirrorH5/corporeity-qiyu.png';
import tebingImage from '@/assets/image/mirrorH5/corporeity-tebing.png';
import tipsIcon from '@/assets/image/mirrorH5/corporeity-tips.png';
import headPng from '@/assets/image/mirrorH5/head.png';
import bgPng from '@/assets/image/mirrorH5/ng3.png';
import './index.less';
import { healthViewDetailV2 } from '@/services/mirrorH5';
import { useSearchParams, history } from 'umi';

const getTypeImage = (type: string) => {
  switch (type) {
    case 'A':
      return pingheImage;
    case 'B':
      return qixuImage;
    case 'C':
      return yangxuImage;
    case 'D':
      return yingxuImage;
    case 'E':
      return tanshiImage;
    case 'F':
      return shireImage;
    case 'G':
      return xueyuImage;
    case 'H':
      return qiyuImage;
    case 'I':
      return tebingImage;
    default:
      // return defaultImage;
      return pingheImage;
  }
};

export default function Report() {
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('reportId') || '';
  const [detail, setDetail] = useState<any>(null);
  const getDetail = async () => {
    const res = await healthViewDetailV2({ reportId });
    console.log(res);
    setDetail(res.resultObject);
  };

  useEffect(() => {
    getDetail();
  }, []);

  return (
    <div className="report-page">
      <div className="report-page-head" style={{ backgroundImage: `url(${headPng})` }}>
        <div className="report-page-head-img">
          <img src={getTypeImage(detail?.typeNameCode || 'A')} alt="typeImage" />
        </div>
      </div>
      <div className="report-page-tips">您的妆容、现场光线和饮食将影响检测结果，可能每次测试结果会有所不同。</div>

      <div className="report-page-section" style={{ backgroundImage: `url(${bgPng})` }}>
        <div className="section-tags">
          {detail?.constitutionCodeName && (
            <div className="section-tag">
              <span className="section-tag-text">{detail?.constitutionCodeName || ''}</span>
              <span className="section-tag-icon">主</span>
            </div>
          )}

          {detail?.secondConstitutionCodeName && (
            <div className="section-tag">
              <span className="section-tag-text">{detail?.secondConstitutionCodeName || ''}</span>
              <span className="section-tag-icon">兼</span>
            </div>
          )}
        </div>

        <div className="section-description">表现为：{detail?.syndrome || ''}</div>

        <div className="section-cards">
          <div className="section-card">
            <div className="section-card-label">宜</div>
            <div className="section-card-content">{detail?.suitable || ''}</div>
          </div>

          <div className="section-card">
            <div className="section-card-label warning-icon">忌</div>
            <div className="section-card-content">{detail?.taboo || ''}</div>
          </div>
        </div>

        <div className="section-result">您的身体{detail?.constitutionDescriptionV2 || ''}</div>
      </div>

      <div className="report-page-summary">
        <div className="section-title">中医总体综述</div>
        <div className="section-summary">{detail?.complexContent}</div>
      </div>

      <div className="report-page-shiyi">
        <div className="shiyi-head">
          <div className="shiyi-head-item">通</div>
          <div className="shiyi-head-item">俗</div>
          <div className="shiyi-head-item">释</div>
          <div className="shiyi-head-item">义</div>
        </div>
        <div className="shiyi-content">{detail?.simpleContent}</div>
      </div>

      {/* <div className="report-page-reason">
        <div className="section-title">体质形成原因分析</div>
        <div className="section-reason">
          <div className="section-reason-item">1</div>
          <div className="section-reason-text">
            <span className="section-reason-text-title">先天禀赋：</span>
            {detail?.formationReasonAnalysis?.congenital}
          </div>
        </div>

        <div className="section-reason">
          <div className="section-reason-item">2</div>
          <div className="section-reason-text">
            <span className="section-reason-text-title">后天情志：</span>
            {detail?.formationReasonAnalysis?.acquired}
          </div>
        </div>
      </div> */}

      <div className="report-page-reason">
        <div className="section-title">日常调护建议</div>
        <div className="section-reason">
          <div className="section-reason-item">1</div>
          <div className="section-reason-text">
            <span className="section-reason-text-title">饮食调养：</span>
            {detail?.livingCare?.food}
          </div>
        </div>

        <div className="section-reason">
          <div className="section-reason-item">2</div>
          <div className="section-reason-text">
            <span className="section-reason-text-title">起居调护：</span>
            {detail?.livingCare?.life}
          </div>
        </div>
      </div>

      <div className="report-tips">
        <img src={tipsIcon} alt="tipsIcon" />
        本助手仅提供中医康养方案建议，所有调养方案需要由执业医师在系统中电子签名后方可生效，急重症请立即线下就医！
      </div>

      <div className="report-footer">
        <div
          className="report-footer-text"
          onClick={() => {
            history.push(`/mirrorH5/reportdetail?reportId=${reportId}`);
          }}
        >
          体质分析详情
        </div>
        <div
          className="report-footer-text primary-btn"
          onClick={() => {
            history.push(`/mirrorH5/conditioningPlan2?reportId=${reportId}`);
          }}
        >
          调理方案
        </div>
      </div>
    </div>
  );
}
