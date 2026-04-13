import React, { useEffect, useState, useRef } from 'react';
import PureModal from '@/components/PureModal';
import { message, Spin } from 'antd';
import { bodyCheckDetail, generateAdjustmentPlan } from '@/services/selfTest';
import Result from '../Result';
import './index.less';
import { useModel } from '@/hooks';
import { getThemeImg } from '@/pages/aiChat/theme';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import 'github-markdown-css/github-markdown-light.css';

const HistoryModal = (props: { visible: boolean; reportId: string; onCancel: () => void }) => {
  const { visible, reportId, onCancel } = props;
  const themeImg = getThemeImg();
  const [checkDetail, setCheckDetail] = useState<any>(null);
  const [checkDetailLoading, setCheckDetailLoading] = useState<boolean>(true);
  const [regimenContent, setRegimenContent] = useState<string>('');
  // 是否展示体质调理的按钮
  const [loading, setLoading] = useState<boolean>(false);
  const [showRegimenButton, setShowRegimenButton] = useState<boolean>(false);
  const [model] = useModel();

  // 滚动相关的状态和ref
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [userHasScrolled, setUserHasScrolled] = useState<boolean>(false);
  useEffect(() => {
    if (visible) {
      getReportDetail();
      getRegimen();
      // 重置滚动状态
      setUserHasScrolled(false);
    } else {
      setCheckDetail(null);
      setRegimenContent('');
      setShowRegimenButton(false);
      setLoading(false);
      setCheckDetailLoading(true);
    }
  }, [visible]);

  // 监听内容变化，自动滚动到底部
  useEffect(() => {
    if (loading && !userHasScrolled && scrollContainerRef.current) {
      scrollToBottom();
    }
  }, [regimenContent, loading, userHasScrolled]);

  // 滚动到底部的函数
  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  // 检测用户是否手动滚动
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const isCurrentlyAtBottom = scrollHeight - scrollTop <= clientHeight + 10; // 10px 容错

    // 如果用户向上滚动了，标记为已手动滚动
    if (!isCurrentlyAtBottom && loading) {
      setUserHasScrolled(true);
    }

    // 如果用户滚动到底部，重置手动滚动状态
    if (isCurrentlyAtBottom) {
      setUserHasScrolled(false);
    }
  };

  const getReportDetail = async () => {
    const res: any = await bodyCheckDetail({ reportId });
    const { resultCode, resultObject, resultMsg } = res;
    if (resultCode === '0') {
      setCheckDetail(resultObject);
      setCheckDetailLoading(false);
    } else {
      message.error(resultMsg || '获取报告详情失败');
    }
  };

  // 获取体质调理
  const getRegimen = async () => {
    const res: any = await generateAdjustmentPlan({
      reportId,
    });
    const { resultCode, resultObject } = res;
    if (resultCode === '0') {
      if (resultObject) {
        setRegimenContent(resultObject);
        setShowRegimenButton(false);
      } else {
        setShowRegimenButton(true);
      }
    }
  };

  // 流式输出
  const chatRegimenStream = async () => {
    if (loading) return;

    try {
      setLoading(true);
      message.loading('正在分析...', 0);
      // 开始流式输出时重置滚动状态
      setUserHasScrolled(false);
      setRegimenContent('');
      const result = await fetch('/app/digital-human/recommendPlans', {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportId),
      });

      if (!result.ok) {
        throw new Error('Network response was not ok');
      }

      const reader = result.body?.getReader();
      if (!reader) {
        throw new Error('No reader available');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          // 流式输出结束
          setLoading(false);
          setShowRegimenButton(false);
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        let pos;

        while (buffer.indexOf('\n') > -1) {
          pos = buffer.indexOf('\n');
          const chunk = buffer.slice(0, pos);
          buffer = buffer.slice(pos + 1);

          if (chunk.startsWith('data:')) {
            // 去掉 "data:" 前缀并去除首尾空格
            const messageText = chunk.slice(5).trim();
            try {
              const parsedData = JSON.parse(JSON.parse(messageText).resultObject);
              const content = parsedData?.choices[0]?.delta?.content;
              if (content) {
                message.destroy();
                setRegimenContent(prev => prev + content);
              }
            } catch (parseError) {
              // errorCallback();
            }
          }
        }
      }
    } catch (error: any) {
      message.error(error);
      if (error.name === 'AbortError') {
        setLoading(false);
      } else {
        setLoading(false);
        message.error('服务器繁忙');
      }
    }
  };

  return (
    visible && (
      <PureModal width={800} title="" onCancel={onCancel} footer={null} maskClosable={false}>
        <Spin spinning={checkDetailLoading}>
          <div ref={scrollContainerRef} className={`history-content-modal ${model}`} onScroll={handleScroll}>
            <div className="inner-content">
              <Result checkDetail={checkDetail} hiddenButton />
              <div className="markdown-body">
                <ReactMarkdown
                  // 解析表格
                  remarkPlugins={[remarkGfm]}
                  // 解析代码块
                  rehypePlugins={[rehypeRaw]}
                >
                  {regimenContent}
                </ReactMarkdown>
              </div>
              {showRegimenButton && (
                <div className="bottom-fix-btn" onClick={chatRegimenStream}>
                  <img className="img" src={themeImg.iconAdjustment} alt="体质调理" />
                  <span>体质调理</span>
                </div>
              )}
            </div>
          </div>
        </Spin>
      </PureModal>
    )
  );
};

export default HistoryModal;
