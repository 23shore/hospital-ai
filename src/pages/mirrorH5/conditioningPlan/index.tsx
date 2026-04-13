/* eslint-disable */
import './index.less';
import tipsIcon from '@/assets/image/mirrorH5/corporeity-tips.png';
import React, { useEffect, useMemo, useState } from 'react';
import MarkdownIt from 'markdown-it';
import 'github-markdown-css/github-markdown-light.css';
import { message } from 'antd';
import { getRecommendPlansWithTag } from '@/services/mirrorH5';
import { useSearchParams } from 'umi';
import downOutline from '@/assets/image/mirrorH5/down-outlined.png';
import NoData from '@/components/NoData';

// 饮食建议、常规调养、穴位理疗、功法养生、五音疗法、总结
import png1 from '@/assets/image/mirrorH5/new/1.png';
import png2 from '@/assets/image/mirrorH5/new/2.png';
import png3 from '@/assets/image/mirrorH5/new/3.png';
import png4 from '@/assets/image/mirrorH5/new/4.png';
import png5 from '@/assets/image/mirrorH5/new/5.png';
import png6 from '@/assets/image/mirrorH5/new/6.png';
import png7 from '@/assets/image/mirrorH5/new/7.png';

export default function ConditioningPlan() {
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('reportId') || '';
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<any>([]);
  const [expandedIndexes, setExpandedIndexes] = useState<number[]>([0]);

  const md = useMemo(() => new MarkdownIt({ html: true, linkify: true, typographer: true }), []);

  const handleToggle = (index: number) => {
    setExpandedIndexes(prev => (prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]));
  };

  const chatRegimenStream = async () => {
    if (loading) return;
    setLoading(true);
    const result: any = await getRecommendPlansWithTag({ id: reportId });
    setLoading(false);
    const { resultCode, resultObject, resultMsg } = result;
    if (resultCode === '0') {
      setContent(resultObject || []);
    } else {
      message.error(resultMsg);
    }
  };

  const getIcon = (title: string) => {
    switch (title) {
      case '饮食建议':
        return png1;
      case '常规调养':
        return png2;
      case '穴位理疗':
        return png3;
      case '功法养生':
        return png4;
      case '五音疗法':
        return png5;
      case '总结':
        return png6;
      default:
        return png7;
    }
  };

  useEffect(() => {
    document.title = '调理方案';
    chatRegimenStream();
  }, []);
  return (
    <div className="conditioningPlanContainer">
      {content?.length > 0 ? (
        <>
          {content?.map((item: any, index: number) => (
            <div className="cardContainer" key={index}>
              <div className="cardTitleContainer" onClick={() => handleToggle(index)}>
                <div className="cardTitle">
                  <img src={getIcon(item.title)} alt="corporeityIcon" />
                  {item.title}
                </div>
                <img
                  src={downOutline}
                  alt="downOutline"
                  className={`downIcon ${expandedIndexes.includes(index) ? 'rotate' : ''}`}
                />
              </div>
              {expandedIndexes.includes(index) && (
                <div
                  key={index}
                  className="markdown-body"
                  // eslint-disable-next-line
                  dangerouslySetInnerHTML={{ __html: md.render(item.content || '') }}
                />
              )}
            </div>
          ))}
          <div className="reportTips">
            <img src={tipsIcon} alt="tipsIcon" />
            本助手仅提供中医康养方案建议，所有调养方案需要由执业医师在系统中电子签名后方可生效，急重症请立即线下就医！
          </div>
        </>
      ) : (
        <div className="no-data-wrap">
          <NoData text="暂无方案详情" />
        </div>
      )}
    </div>
  );
}
