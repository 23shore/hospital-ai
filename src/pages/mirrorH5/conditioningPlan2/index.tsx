/* eslint-disable */
import './index.less';
import tipsIcon from '@/assets/image/mirrorH5/corporeity-tips.png';
import React, { useEffect, useMemo, useState } from 'react';
import MarkdownIt from 'markdown-it';
import 'github-markdown-css/github-markdown-light.css';
import { message, Spin } from 'antd';
import { getRecommendPlansWithTag } from '@/services/mirrorH5';
import { useSearchParams } from 'umi';
import downOutline from '@/assets/image/mirrorH5/down-outlined.png';
import NoData from '@/components/NoData';
import defaultProductImg from '@/assets/image/mirrorH5/default-image.png';
import { history } from 'umi';

// 饮食建议、常规调养、穴位理疗、功法养生、五音疗法、总结
import png1 from '@/assets/image/mirrorH5/new/1.png';
import png2 from '@/assets/image/mirrorH5/new/2.png';
import png3 from '@/assets/image/mirrorH5/new/3.png';
import png4 from '@/assets/image/mirrorH5/new/4.png';
import png5 from '@/assets/image/mirrorH5/new/5.png';
import png6 from '@/assets/image/mirrorH5/new/6.png';
import png7 from '@/assets/image/mirrorH5/new/7.png';

const formatPrice = (price: string | number | undefined | null) => {
  if (price === undefined || price === null || price === '') {
    return '';
  }
  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice)) {
    return `${price}`;
  }
  return numericPrice.toFixed(2);
};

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

  const handleProductClick = (productId?: string) => {
    if (!productId) return;
    const targetUrl = `/mirrorH5/product?productId=${productId}`;
    history.push(targetUrl);
  };

  const chatRegimenStream = async () => {
    if (loading) return;
    setLoading(true);
   
    const result: any = await getRecommendPlansWithTag({ id: reportId });
    setTimeout(() => {
      setLoading(false);
    }, 0);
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
          {content?.map((item: any, index: number) => {
            const fallbackProducts = item.recommendedProducts || [];
            const showRecommendProducts = item?.title === '饮食建议';
            const showRecommendVideos = item?.title === '功法养生';

            return (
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
                  <>
                    <div
                      key={index}
                      className="markdown-body"
                      // eslint-disable-next-line
                      dangerouslySetInnerHTML={{ __html: md.render(item.content || '') }}
                    />
                    {showRecommendProducts && fallbackProducts.length > 0 && (
                      <div className="recommendWrap">
                        <div className="recommendHeader">
                          <span className="recommendHeaderLine" />
                          {item.title === '饮食建议' ? '推荐食疗' : '推荐商品'}
                        </div>
                        <div className="recommendList">
                          {fallbackProducts.map((product: any) => {
                            const priceText = product?.price ? `¥ ${formatPrice(product.price)}` : '';
                            const descText = product?.description || '';
                            const cover = product?.coverUrl || defaultProductImg;
                            return (
                              <div
                                className="recommendItem"
                                key={product.id}
                                onClick={() => handleProductClick(product?.id)}
                                role="presentation"
                              >
                                <div className="recommendItemCoverWrapper">
                                  <img src={cover} alt={product.name} className="recommendItemCover" />
                                </div>
                                <div className="recommendItemContent">
                                  <div className="recommendItemRow">
                                    <span className="recommendItemName">{product.name}</span>
                                  </div>
                                  {priceText && <div className="recommendItemPrice">{priceText}</div>}
                                  {descText && <div className="recommendItemDesc">{descText}</div>}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {showRecommendVideos && fallbackProducts.length > 0 && (
                      <div className="recommendWrap">
                        <div className="recommendHeader">
                          <span className="recommendHeaderLine" />
                          推荐视频
                        </div>
                        <div className="recommendList">
                          {fallbackProducts.map((video: any) => {
                            const cover = video?.coverUrl || defaultProductImg;
                            return (
                              <a
                                className="recommendItem"
                                key={video.id}
                                href={video?.playUrl || video?.url || video?.link || '#'}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <div className="recommendItemCoverWrapper">
                                  <img src={cover} alt={video.title} className="recommendItemCover" />
                                  <span className="recommendItemPlayIcon" />
                                </div>
                                <div className="recommendItemContent">
                                  <div className="recommendItemRow">
                                    <span className="recommendItemName">{video.title || '功法推荐'}</span>
                                  </div>
                                  {video?.description && (
                                    <div className="recommendItemDesc">{video.description}</div>
                                  )}
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
          <div className="reportTips">
            <img src={tipsIcon} alt="tipsIcon" />
            本助手仅提供中医康养方案建议，所有调养方案需要由执业医师在系统中电子签名后方可生效，急重症请立即线下就医！
          </div>
        </>
      ) : (
        loading ? <div className='loadingcontainer'>
          <Spin spinning={loading}></Spin>
        </div> : (
          <div className="no-data-wrap">
            <NoData text="暂无方案详情" />
          </div>
        )
      )}
    </div>
  );
}
