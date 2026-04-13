/*
 * @Author: Marshall
 * @Date: 2025-07-28 10:38:31
 * @LastEditors: Marshall Wang wang.minhua3@iwhalecloud.com
 * @LastEditTime: 2025-08-16 14:10:39
 * @Description:
 * @FilePath: /hospital-ai-helper/src/pages/regimen/index.tsx
 */
/* eslint-disable */
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'umi';
// @ts-ignore
import MarkdownIt from 'markdown-it';
import './index.less';
import { generateAdjustmentPlan } from '@/services/regimen';
import { QRCode } from 'antd';
import { CloseCircleOutlined } from '@ant-design/icons';

const md = new MarkdownIt();

interface ChatParams {
  // 根据实际需求定义聊天参数的类型
  [key: string]: any;
}

const Regimen: React.FC = () => {
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('reportId');

  const [loading, setLoading] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);
  const [markdownContent, setMarkdownContent] = useState<string>('');
  const [answerStr, setAnswerStr] = useState<string>('');
  const [chatParams] = useState<ChatParams>({});
  // 是否应该自动滚动
  const [shouldAutoScroll, setShouldAutoScroll] = useState<boolean>(true);

  // 用于自动滚动的 ref
  const contentRef = useRef<HTMLDivElement>(null);
  // 记录上次滚动位置
  const lastScrollTop = useRef<number>(0);
  // 滚动检测定时器
  const scrollCheckTimer = useRef<NodeJS.Timeout | null>(null);
  // 防抖定时器
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  // 用户最后滚动时间
  const lastUserScrollTime = useRef<number>(0);
  const [qrcodeUrl, setQrcodeUrl] = useState<string | null>(null);
  const [showQrcodeModal, setShowQrcodeModal] = useState<boolean>(false);

  const handleHideQrcodeModal = () => {
    setShowQrcodeModal(false);
  };
  // 用户滚动处理函数
  const handleUserScroll = useCallback((event?: Event) => {
    // 确定滚动源
    const isWindowScroll = !event || event.target === window || event.target === document;
    const scrollElement = isWindowScroll ? window : contentRef.current;

    if (!scrollElement) return;

    const currentTime = Date.now();

    // 获取滚动位置
    let currentScrollTop: number;
    let scrollHeight: number;
    let clientHeight: number;

    if (isWindowScroll) {
      currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;
      scrollHeight = document.documentElement.scrollHeight;
      clientHeight = window.innerHeight;
    } else {
      currentScrollTop = contentRef.current!.scrollTop;
      scrollHeight = contentRef.current!.scrollHeight;
      clientHeight = contentRef.current!.clientHeight;
    }

    // 计算滚动方向
    const scrollDirection = currentScrollTop > lastScrollTop.current ? 'down' : 'up';
    const isAtBottom = currentScrollTop + clientHeight >= scrollHeight - 10;

    console.log('滚动事件:', {
      source: isWindowScroll ? 'window' : 'container',
      direction: scrollDirection,
      currentScrollTop,
      scrollHeight,
      clientHeight,
      isAtBottom,
      shouldAutoScroll,
      timestamp: new Date().toLocaleTimeString(),
    });

    // 记录用户滚动时间
    lastUserScrollTime.current = currentTime;

    // 清除之前的防抖定时器
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // 如果用户向上滚动，立即禁用自动滚动
    if (scrollDirection === 'up') {
      setShouldAutoScroll(false);
      console.log('用户向上滚动，禁用自动滚动');
      return;
    }

    // 如果用户向下滚动但不在底部，也禁用自动滚动
    if (scrollDirection === 'down' && !isAtBottom) {
      setShouldAutoScroll(false);
      console.log('用户向下滚动但不在底部，禁用自动滚动');
      return;
    }

    // 只有当用户在底部且向下滚动时，才考虑重新启用自动滚动
    if (scrollDirection === 'down' && isAtBottom) {
      // 使用防抖，确保用户真的停止滚动
      debounceTimer.current = setTimeout(() => {
        const timeSinceLastScroll = Date.now() - lastUserScrollTime.current;
        // 如果 1秒 内没有新的滚动，认为用户停止滚动
        if (timeSinceLastScroll >= 1000) {
          setShouldAutoScroll(true);
          console.log('用户在底部停止滚动，启用自动滚动');
        }
      }, 1000);
    }

    lastScrollTop.current = currentScrollTop;
  }, []);

  // 设置滚动检测
  useEffect(() => {
    const contentElement = contentRef.current;
    if (!contentElement) return;

    // 初始化滚动位置
    lastScrollTop.current = contentElement.scrollTop;

    // 添加滚动事件监听，使用 passive: false 确保可以阻止默认行为
    contentElement.addEventListener('scroll', handleUserScroll, { passive: false });

    // 同时监听 window 的滚动事件，以防容器滚动不生效
    window.addEventListener('scroll', handleUserScroll, { passive: false });

    console.log('滚动事件监听器已添加');

    // 清理函数
    return () => {
      contentElement.removeEventListener('scroll', handleUserScroll);
      window.removeEventListener('scroll', handleUserScroll);
      if (scrollCheckTimer.current) {
        clearTimeout(scrollCheckTimer.current);
      }
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      console.log('滚动事件监听器已清理');
    };
  }, [handleUserScroll]);

  // 更新 Markdown 内容的函数
  const updateMarkdownContent = useCallback(async (content: string) => {
    setMarkdownContent(prev => {
      const newContent = prev + content;
      setAnswerStr(md.render(newContent));
      return newContent;
    });
  }, []);

  // 流式请求失败
  const errorCallback = useCallback(() => {
    setMarkdownContent('服务器繁忙，请稍后再试。');
    setAnswerStr(md.render('服务器繁忙，请稍后再试。'));
    setLoading(false);
    setIsError(true);
  }, []);

  // 流式请求结束
  const finishChat = useCallback(() => {
    setLoading(false);
    // if (!markdownContent) {
    //   setMarkdownContent('服务器繁忙，请稍后再试。');
    //   setAnswerStr(md.render('服务器繁忙，请稍后再试。'));
    //   setIsError(true);
    // }
  }, [markdownContent]);

  // H5 版本的聊天流式请求
  const chatStreamForH5 = useCallback(async () => {
    setLoading(true);
    setIsError(false);
    setMarkdownContent('正在分析中...');
    setAnswerStr(md.render('正在分析中...'));
    // 重置滚动状态
    setShouldAutoScroll(true);

    try {
      const result = await fetch('/app/digital-human/recommendPlans', {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportId),
      });

      setLoading(false);

      if (!result.ok) {
        throw new Error('Network response was not ok');
      }

      setMarkdownContent('');
      setAnswerStr('');

      const reader = result.body?.getReader();
      if (!reader) {
        throw new Error('No reader available');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            setLoading(false);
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
              const message = chunk.slice(5).trim();
              try {
                const parsedData = JSON.parse(JSON.parse(message).resultObject);
                const content = parsedData?.choices[0]?.delta?.content;
                if (content) {
                  await updateMarkdownContent(content);
                }
              } catch (parseError) {
                // errorCallback();
              }
            }
          }
        }
      } catch (error) {
        // errorCallback();
      } finally {
        finishChat();
      }
    } catch (error) {
      // errorCallback();
    }
  }, [reportId, chatParams, updateMarkdownContent, errorCallback, finishChat]);

  // 智能自动滚动
  const smartAutoScroll = useCallback(() => {
    if (!shouldAutoScroll) {
      console.log('自动滚动被禁用');
      return;
    }

    // 清除之前的定时器
    if (scrollCheckTimer.current) {
      clearTimeout(scrollCheckTimer.current);
    }

    // 使用 setTimeout 确保 DOM 更新完成后再滚动
    scrollCheckTimer.current = setTimeout(() => {
      if (!shouldAutoScroll) {
        console.log('滚动前再次检查：自动滚动被禁用');
        return;
      }

      console.log('执行自动滚动');

      // 优先尝试容器滚动
      if (contentRef.current) {
        const container = contentRef.current;
        const currentScrollTop = container.scrollTop;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;

        // 如果容器有内容且不在底部，滚动容器
        if (scrollHeight > clientHeight) {
          container.scrollTop = scrollHeight;
          console.log('容器滚动到底部:', { currentScrollTop, scrollHeight, clientHeight });
          return;
        }
      }

      // 如果容器滚动不生效，尝试页面滚动
      const pageScrollHeight = document.documentElement.scrollHeight;
      const pageClientHeight = window.innerHeight;
      const pageCurrentScroll = window.pageYOffset || document.documentElement.scrollTop;

      if (pageScrollHeight > pageClientHeight) {
        const targetScrollTop = pageScrollHeight - pageClientHeight;
        window.scrollTo({ top: targetScrollTop, behavior: 'smooth' });
        console.log('页面滚动到底部:', {
          current: pageCurrentScroll,
          target: targetScrollTop,
          total: pageScrollHeight,
        });
      }
    }, 100);
  }, [shouldAutoScroll]);

  // 自动滚动到底部
  useEffect(() => {
    // 只有在自动滚动开启且用户没有主动滚动时才执行
    if (shouldAutoScroll && answerStr) {
      // 检查用户是否在最近 2 秒内滚动过
      const timeSinceLastScroll = Date.now() - lastUserScrollTime.current;
      if (timeSinceLastScroll > 2000) {
        console.log('内容更新，执行自动滚动');
        smartAutoScroll();
      } else {
        console.log('用户最近滚动过，跳过自动滚动');
      }
    }
  }, [answerStr, shouldAutoScroll, smartAutoScroll]);

  // 获取详情
  const getDetail = async () => {
    const res: any = await generateAdjustmentPlan({
      reportId,
    });
    const { resultCode, resultObject } = res;
    if (resultCode === '0') {
      if (resultObject) {
        setShouldAutoScroll(false);
        setAnswerStr(md.render(resultObject));
        setLoading(false);
      } else {
        chatStreamForH5();
      }
    }
  };

  useEffect(() => {
    document.title = `体质调理`;
    getDetail();
    // 取浏览器协议和域名
    const protocol = window.location.protocol;
    const host = window.location.host;
    const qrcodeUrl = `${protocol}//${host}/regimen?reportId=${reportId}`;
    setQrcodeUrl(qrcodeUrl);
  }, []);

  return (
    <div className="prescribe-auto-page">
      {/* 加载状态 */}
      {loading && (
        <div className="loading-container">
          <div className="loading-spinner">
            <div className="spinner-arc"></div>
          </div>
          <div className="loading-text">调理报告生成中，请耐心等待</div>
        </div>
      )}

      {/* 内容区域 */}
      <div className="content" ref={contentRef}>
        {/* <div className="qrcode-btn" onClick={()=>setShowQrcodeModal(true)}>下载报告</div> */}
        {answerStr && <div dangerouslySetInnerHTML={{ __html: answerStr }} />}
      </div>

      {showQrcodeModal && (
        <div className="qrcode-modal">
         
          <div className="qrcode-modal-mask" />
          <div className="qrcode-modal-content">
            <CloseCircleOutlined style={{ fontSize: '20px', color: '#fff', cursor: 'pointer', zIndex: 20 }} className="qrcode-modal-close" onClick={handleHideQrcodeModal} />
            <div className="qrcode-modal-title">微信扫码查看报告</div>
            <QRCode size={240} value={qrcodeUrl || ''} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Regimen;
