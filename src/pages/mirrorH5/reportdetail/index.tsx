/* eslint-disable */
import './index.less';
import Wordcloud from './wordcloud';
import tipsIcon from '@/assets/image/mirrorH5/corporeity-tips.png';
import { useSearchParams, history } from 'umi';
import { useState, useEffect, useMemo, useRef } from 'react';
import { healthViewDetailV2 } from '@/services/mirrorH5';
const ReportDetailPage = () => {
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('reportId') || '';
  const [detail, setDetail] = useState<any>(null);
  const tongueItemsRef = useRef<HTMLDivElement>(null);
  const facialItemsRef = useRef<HTMLDivElement>(null);
  const [tongueExpanded, setTongueExpanded] = useState(false);
  const [facialExpanded, setFacialExpanded] = useState(false);
  const [tongueShowExpand, setTongueShowExpand] = useState(false);
  const [facialShowExpand, setFacialShowExpand] = useState(false);
  const getDetail = async () => {
    const res = await healthViewDetailV2({ reportId });
    console.log(res);
    setDetail(res.resultObject);
  };
  useEffect(() => {
    document.title = '报告详情';
    getDetail();
  }, []);

  // 检测舌象列表高度
  useEffect(() => {
    if (tongueItemsRef.current && detail?.tongueTableData) {
      // 等待 DOM 渲染完成后再检测
      setTimeout(() => {
        if (tongueItemsRef.current) {
          const height = tongueItemsRef.current.scrollHeight;
          setTongueShowExpand(height > 300);
        }
      }, 0);
    }
  }, [detail?.tongueTableData]);

  // 检测面象列表高度
  useEffect(() => {
    if (facialItemsRef.current && detail?.facialTableData) {
      // 等待 DOM 渲染完成后再检测
      setTimeout(() => {
        if (facialItemsRef.current) {
          const height = facialItemsRef.current.scrollHeight;
          setFacialShowExpand(height > 300);
        }
      }, 0);
    }
  }, [detail?.facialTableData]);

  // 获取异常数据的前4个
  const getAbnormalItems = (tableData: any[]) => {
    if (!tableData || !Array.isArray(tableData)) return [];
    return tableData.filter((item: any) => item.col4 === '异常').slice(0, 4);
  };

  // 舌象异常数据
  const tongueAbnormalItems = useMemo(() => {
    return getAbnormalItems(detail?.tongueTableData || []);
  }, [detail?.tongueTableData]);

  // 面象异常数据
  const facialAbnormalItems = useMemo(() => {
    return getAbnormalItems(detail?.facialTableData || []);
  }, [detail?.facialTableData]);

  // 计算舌象异常数量
  const tongueAbnormalCount = useMemo(() => {
    if (!detail?.tongueTableData || !Array.isArray(detail.tongueTableData)) return 0;
    return detail.tongueTableData.filter((item: any) => item.col4 === '异常').length;
  }, [detail?.tongueTableData]);

  // 计算面象异常数量
  const facialAbnormalCount = useMemo(() => {
    if (!detail?.facialTableData || !Array.isArray(detail.facialTableData)) return 0;
    return detail.facialTableData.filter((item: any) => item.col4 === '异常').length;
  }, [detail?.facialTableData]);

  // 位置类名数组
  const positionClasses = ['positon1', 'positon2', 'positon3', 'positon4'];

  return (
    <div className="report-detail-page">
      <div className="report-detail-head">体质辨识</div>
      <div className="report-detail-content">
        <Wordcloud mainList={detail?.constitutionIdentificationList} secondList={detail?.secondConstitutionIdentificationList} />
      </div>

      <div className="report-head-num">
        <div className="report-head-num-text">1</div>
        <div className="report-head-num-text-title">体质说明</div>
      </div>
      {detail?.constitutionAssessmentList.map((item: any) => (
        <div className="report-tizhi">
          <div className="report-tizhi-tag">{item.constitutionName}</div>
          <div className="report-tizhi-content">{item.commonPerformance}</div>
        </div>
      ))}

      {/* <div className="report-head-num mgt16">
        <div className="report-head-num-text">2</div>
        <div className="report-head-num-text-title">风险评估</div>
      </div>

      <div className="report-fengxian-title">结直肠癌</div>
      <div className="report-fengxian-content">根据您的舌象特征分析，存在与结直肠癌相关的某些风险提示。</div>
      <div className="report-tips">
        <img src={tipsIcon} alt="tipsIcon" />
        请注意，舌诊仅为中医体质评估的参考，如有相关不适症状，建议您立即前往正规医院消化内科或肛肠科就诊，进行专业检查
      </div> */}
      <div className="report-detail-head">舌象分析</div>

      {/* <div className="report-tongue-result">{detail?.tongueConstitutionBrief}</div> */}
      {tongueAbnormalCount > 0 && (
        <div className="report-tongue-result">
          您的舌象有
          <span style={{ color: '#cb5300', fontWeight: 'bold', fontSize: '15px', padding: '0 4px' }}>{tongueAbnormalCount}</span>
          项异常
        </div>
      )}

      <div className="report-tongue-img">
        <div className="imageTag">隐私保护</div>
        <div className="tongue-image">
          <img src={detail?.tongueSplitUrl} alt="tongueImg" />

          {tongueAbnormalItems.map((item: any, index: number) => (
            <div key={index} className={`tongue-image-tag ${positionClasses[index]}`}>
              {item.col2}
            </div>
          ))}
        </div>
      </div>
      <div className="report-tongue-items-wrapper">
        <div
          ref={tongueItemsRef}
          className={`report-tongue-items ${tongueExpanded ? 'expanded' : ''} ${tongueShowExpand ? 'has-overflow' : ''}`}
        >
          {detail?.tongueTableData?.map((item: any, index: number) => (
            <div key={index} className="report-tongue-item">
              <div className="tongue-item-head">
                <span>{item.col1}：</span>
                <span>{item.col2}</span>
              </div>
              <div className="tongue-item-text">{item.col3}</div>
            </div>
          ))}
        </div>
        {tongueShowExpand && (
          <div className={`expand-wrapper ${tongueExpanded ? 'expanded' : ''}`}>
            <div className="expand-shadow"></div>
            <div className="expand-btn" onClick={() => setTongueExpanded(!tongueExpanded)}>
              {tongueExpanded ? '收起' : '展开'}
            </div>
          </div>
        )}
      </div>

      <div className="report-detail-head mgt16">面象分析</div>

      {/* <div className="report-tongue-result">{detail?.facialConstitutionBrief}</div> */}
      {facialAbnormalCount > 0 && (
        <div className="report-tongue-result">
          您的面象有
          <span style={{ color: '#cb5300', fontWeight: 'bold', fontSize: '15px', padding: '0 4px' }}>{facialAbnormalCount}</span>
          项异常
        </div>
      )}

      <div className="report-tongue-img">
        <div className="imageTag">隐私保护</div>
        <div className="tongue-image">
          <img src={detail?.facialUrl} alt="tongueImg" />

          {facialAbnormalItems.map((item: any, index: number) => (
            <div key={index} className={`tongue-image-tag ${positionClasses[index]}`}>
              {item.col2}
            </div>
          ))}
        </div>
      </div>
      <div className="report-tongue-items-wrapper">
        <div
          ref={facialItemsRef}
          className={`report-tongue-items ${facialExpanded ? 'expanded' : ''} ${facialShowExpand ? 'has-overflow' : ''}`}
        >
          {detail?.facialTableData?.map((item: any, index: number) => (
            <div key={index} className="report-tongue-item">
              <div className="tongue-item-head">
                <span>{item.col1}：</span>
                <span>{item.col2}</span>
              </div>
              <div className="tongue-item-text">{item.col3}</div>
            </div>
          ))}
        </div>
        {facialShowExpand && (
          <div className={`expand-wrapper ${facialExpanded ? 'expanded' : ''}`}>
            <div className="expand-shadow"></div>
            <div className="expand-btn" onClick={() => setFacialExpanded(!facialExpanded)}>
              {facialExpanded ? '收起' : '展开'}
            </div>
          </div>
        )}
      </div>

      <div className="report-footer">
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
};
export default ReportDetailPage;
