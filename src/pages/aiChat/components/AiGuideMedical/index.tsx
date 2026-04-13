// 智能导诊
import { getThemeImg } from '@/pages/aiChat/theme';
import { useEffect, useRef, useState } from 'react';
import { Button, message } from 'antd';
import UserAvatar from '@/components/UserAvatar';
import { Bubble } from '@ant-design/x';
import { useModel } from '@/hooks';
import { hideBr } from '@/utils/common';
import ReactMarkdown from 'react-markdown';
import 'github-markdown-css/github-markdown-light.css';
import GuideCard from './GuideCard';
import FilesRender from '../FilesRender';

import './index.less';

// 素材
import titleLeft from '@/assets/image/AIChat/titleLeft.png';
import titleRight from '@/assets/image/AIChat/titleRight.png';
import userAvatar from '@/assets/image/AIChat/userAvatar.png';
import { recommendDepartments } from '@/services/AIChat/guide';

export default function Index(props: {
  historyChatId: string;
  // 历史对话列表
  historyChartList: any[];
  // 选择回调
  onCallback: (bool: boolean) => void;
}) {
  const { historyChatId, historyChartList = [], onCallback } = props;

  // const [, setSearchParams] = useSearchParams();

  const [model] = useModel();

  const themeImg = getThemeImg();

  // 聊天列表ref
  const chatListRef = useRef<HTMLDivElement>(null);

  // 新增：用于存储 AbortController 实例的状态
  const [abortController, setAbortController] = useState<any>(null);

  // 新增状态：记录用户是否手动滚动
  const [isUserScrolled, setIsUserScrolled] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);

  // 对话列表
  const [chatList, setChatList] = useState<any>([
    // {
    //   type: 'question',
    //   content: value,
    // },
    // {
    //   // loading: true,
    //   type: 'answer',
    //   content: '',
    // },
    // {
    //   // loading: true,
    //   type: 'form',
    //   content: '',
    // },
  ]);

  useEffect(() => {
    if (!isUserScrolled) {
      scrollToBottom();
      // 手动隐藏div.tab-group 平级的前一个br元素
      hideBr();
    }
  }, [chatList]);

  useEffect(() => {
    // 如果有流式输出正在进行，禁止切换到历史列表
    if (loading || abortController) {
      message.warning('请等待当前对话结束');
      return;
    }

    setChatList(historyChartList);
  }, [historyChartList]);

  useEffect(() => {
    // 如果有流式输出正在进行，禁止切换到历史列表
    if (loading || abortController) {
      return;
    }
  }, [historyChatId]);

  // 滚动到底部的函数
  const scrollToBottom = () => {
    // 有没有编辑状态
    const hasEdit = chatList.some((item: any) => item.edit);
    if (chatListRef.current && !hasEdit) {
      chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
    }
  };

  // 监听滚动事件
  const handleScroll = () => {
    if (chatListRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatListRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 5; // 判断是否接近底部
      setIsUserScrolled(!isAtBottom); // 如果不在底部，说明用户手动滚动了
    }
  };

  const onChat = async (params: any, callback: () => void) => {
    console.log('onChat', params);
    setLoading(true);
    // 大模型给推荐科室
    const { resultCode, resultObject }: any = await recommendDepartments(params);
    if (resultCode === '0') {
      // 组装chatList数据
      setChatList([
        {
          type: 'question',
          content: params?.symptoms?.[0],
        },
        {
          type: 'answer',
          content: resultObject || [],
        }
      ]);
    }
    callback?.();
    setLoading(false);
  };

  return (
    <div className="aiGuideMedicalWrap">
      <div className="mainCom">
        <div className="topCom" ref={chatListRef} onScroll={handleScroll}>
          <div className="welcomeTitle">
            <img src={titleLeft} alt="" />
            你已进入智能导诊
            <img src={titleRight} alt="" />
          </div>
          {/* 聊天列表 */}
          <div className="chat-list">
            {chatList?.length === 0 && (
              <div className="chat-top-welcome">
                <UserAvatar src={themeImg.robotAvatar} size={56} />
                <h1 className="title">智能导诊</h1>
                <div className="desc">根据您的症状，结合《黄帝内经》《伤寒论》等经典及现行国标证候术语，为你推荐最合适的科室。</div>
                <div className="desc">请措述您的主要症状？</div>
                {/* 智能导诊卡片 */}
                <GuideCard onChat={onChat} />
              </div>
            )}
            <div className="chat-list-content content-wrap">
              {chatList.map((item: any, index: number) => {
                return (
                  <span key={`bubble-${index}`}>
                    <Bubble
                      className={`${item.type === 'answer' ? 'robot-bubble' : 'user-bubble'} ${model}`}
                      loading={item.loading}
                      avatar={
                        item.type === 'answer' ? <UserAvatar src={themeImg.robotAvatar} /> : <UserAvatar src={userAvatar} />
                      }
                      placement={item.type === 'answer' ? 'start' : 'end'}
                      header={
                        <>
                          {/* 文件 */}
                          {item.type === 'question' && (item.fileInfoVOList || []).length > 0 && (
                            <FilesRender value={item.fileInfoVOList || []} />
                          )}
                          {/* 深度思考（本期2025年08月暂且不上线） */}
                          {/* {item.type === 'answer' && <Thinking />} */}
                        </>
                      }
                      content={
                        <>
                          {/* ReactMarkdown渲染的内容 */}
                          <div className="markdown-body-wrap">
                            {item.type === 'question' ? (
                              <div className="markdown-body">
                                <ReactMarkdown>{item.content}</ReactMarkdown>
                              </div>
                            ) : (
                              <div className={`markdown-body answer-content ${model}`}>
                                <div className="left-wrap" key={item.name}>
                                  <div className="left-title"><img src={themeImg.iconGuideResult} alt="" />推荐科室</div>
                                  {item.content?.map((item: any) => (
                                    <div className="left-depts" key={item.name}>
                                      <div className="item-name">{item.disease}</div>
                                      <div className="item-sub">
                                        <div>疑似程度：{(item.similarity * 100).toFixed(0)}%</div>
                                        <div>科室：{item.name}</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      }
                      footer={null}
                      style={{ marginBottom: 20 }}
                    />
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bottomCom" style={{ marginBottom: 14 }}>
          {/* 退出提醒 */}
          <div className={`quitRoomBtn ${model}`}>
            <div className="left">
              <img src={themeImg.quit} alt="" />
              智能导诊
            </div>
            <Button
              type="link"
              onClick={() => {
                onCallback(false);
                // 重置状态
                setChatList([]);
                setLoading(false);
                setAbortController(null);
              }}
            >
              退出
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
