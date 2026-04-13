import './index.less';
// 主题色资源
import { getThemeImg } from '@/pages/aiChat/theme';
import React, { useState } from 'react';
import { queryExternalSysLink } from '@/services/AIChat';
import { debounce } from '@/utils/common';
import { useModel } from '@/hooks';

export default function LinkGroup(props: {
  position: 'top' | 'bottom';
  // 选择回调
  onCallback: (param: string) => void;
}) {
  const { position, onCallback } = props;

  // 模型
  const [model] = useModel();

  const [loading, setLoading] = useState<boolean>(false);

  const themeImg = getThemeImg();

  // 业务类别：知识问答：wd_model, 智能开方：kf_model, 病例书写：bl_model,智能审方：sf_model,病历质控：zk_model, AI诊室：zs_model,体质自测：tz_model,
  const topLinkList = [
    {
      icon: themeImg.iconPlan,
      title: 'AI研究方案',
      code: 'aiProgramme',
    },
    {
      icon: themeImg.iconAnalysis,
      title: 'AI数据分析',
      code: 'aiResearchPlatform',
    },
    {
      icon: themeImg.iconTopic,
      title: '科研选题',
      code: 'topic-selected',
    },
    {
      icon: themeImg.iconLiterature,
      title: '搜文献',
      code: 'category-search',
    },
    // {
    //   icon: themeImg.iconLiterature,
    //   title: '药物研究',
    //   code: 'category-search',
    // },
  ];

  const bottomLinkList = [
    [
      {
        icon: themeImg.iconOpen,
        title: '智能开方',
        code: 'aiProgramme',
        type: 'component',
        llmType: 'kf_model',
      },
      {
        icon: themeImg.iconAudit,
        title: '智能审方',
        code: 'aiStandardRoom#2',
        type: 'component',
        llmType: 'review_pre',
      },
      {
        icon: themeImg.iconRecord,
        title: '病历生成',
        code: 'medicalRecord',
        type: 'component',
        llmType: 'bl_model',
      },

      {
        icon: themeImg.iconControl,
        title: '病历质控',
        code: 'aiStandardRoom#1',
        type: 'component',
        llmType: 'medical',
      },
    ],
    [
      {
        icon: themeImg.aiPreConsultingRoom,
        title: '预问诊',
        code: 'aiPreConsultingRoom',
        type: 'component',
        llmType: 'pre_ask',
      },
      {
        icon: themeImg.iconTCM,
        title: '体质自测',
        code: 'aiSelfTest',
        type: 'component',
        llmType: 'tz_model',
      },
      {
        icon: themeImg.aiConsultingRoom,
        title: 'AI诊室',
        code: 'aiConsultingRoom',
        type: 'component',
        llmType: 'zs_model',
      },
      // {
      //   icon: themeImg.iconKangyang,
      //   title: '智能康养',
      //   code: 'aiKangyang',
      //   type: 'component',
      //   llmType: 'keep_life',
      // },
      {
        icon: themeImg.iconKangyang,
        title: '智能导诊',
        code: 'aiGuideMedical',
        type: 'component',
        llmType: 'keep_life',
      },
    ],
  ];

  // 链接跳转
  const getUrl = debounce((item: any) => {
    if (item.type === 'component') {
      onCallback(item);
      return;
    }
    if (loading) {
      return;
    }
    const params: any = {
      menu: item.code,
    };
    setLoading(true);
    queryExternalSysLink(params)
      .then((res: any) => {
        const { resultCode, resultObject } = res;
        if (resultCode === '0') {
          onCallback(resultObject);
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, 200);

  return position === 'top' ? (
    <div className="extra-link-top">
      <div className="link-group">
        {topLinkList?.map((item: any, index) => {
          return (
            <div
              className={`link-item ${model}`}
              style={{ marginTop: index > 4 ? '12px' : '0' }}
              key={`link-item-${index}`}
              onClick={() => getUrl(item)}
            >
              <div className="icon-wrap">
                <img className="icon" src={item.icon} alt="" />
              </div>
              <div className="text">{item.title}</div>
            </div>
          );
        })}
      </div>
    </div>
  ) : (
    <div className="extra-link-bottom">
      {bottomLinkList?.map((item: any) => {
        return (
          <div className="link-group" key={`link-group-${item.title}`}>
            {item.map((v: any, i: number) => (
              <div className={`link-item ${model}`} key={`link-item-${i}`} onClick={() => getUrl(v)}>
                <img className="icon" src={v.icon} alt="" />
                <div className="text">{v.title}</div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
