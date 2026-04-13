// 智能开方
import { getThemeImg } from '@/pages/aiChat/theme';
import React, { useEffect, useRef, useState } from 'react';
import { Button, message, Alert } from 'antd';
import { WarningFilled } from '@ant-design/icons';
import UserAvatar from '@/components/UserAvatar';
import { Bubble, Sender, XStream } from '@ant-design/x';
import { useModel } from '@/hooks';
import { getAuthority } from '@/utils/authority';
import AiHeader from '../AiHeader';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import 'github-markdown-css/github-markdown-light.css';
import SampleDataCardList from '../SampleDataCardList';
import dayjs from 'dayjs';
// import Thinking from '../Thinking';

import './index.less';

// 素材
import titleLeft from '@/assets/image/AIChat/titleLeft.png';
import titleRight from '@/assets/image/AIChat/titleRight.png';
import userAvatar from '@/assets/image/AIChat/userAvatar.png';

const llmType = 'kf_model';

export default function AiConsultingRoom(props: {
  historyChatId: string;
  // 历史对话列表
  historyChartList: any[];
  // 选择回调
  onCallback: (bool: boolean) => void;
  // 刷新历史对话列表
  onLoadHistoryList: () => void;
}) {
  const { historyChatId, historyChartList = [], onCallback, onLoadHistoryList } = props;

  // 模型
  const [model] = useModel();

  const themeImg = getThemeImg();

  // 聊天列表ref
  const chatListRef = useRef<HTMLDivElement>(null);

  // 新增：用于存储 AbortController 实例的状态
  const [abortController, setAbortController] = useState<any>(null);

  // 新增状态：记录用户是否手动滚动
  const [isUserScrolled, setIsUserScrolled] = useState<boolean>(false);

  const [value, setValue] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);

  // const [chatId, setChatId] = useState<string>(
  //   crypto.randomUUID() || 'e7fe0e5f49e44f35a2cdbab5c363acb4',
  // );

  const [chatId, setChatId] = useState<string>('');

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

  // 深度思考
  // const [thinking, setThinking] = useState<boolean>(false);

  // 模型列表
  // const modelList = [
  //   {
  //     name: '灵山中医大模型',
  //     model: 'lingShan',
  //   },
  //   {
  //     name: '素山中药大模型',
  //     model: 'suShan',
  //   },
  // ];

  // 点击样例数据
  const onCardClick = (content: any) => {
    setValue(content || '');
  };

  useEffect(() => {
    if (!isUserScrolled) {
      scrollToBottom();
    }
  }, [chatList]);

  useEffect(() => {
    // 如果有流式输出正在进行，禁止切换到历史列表
    if (loading || abortController) {
      message.warning('请等待当前对话结束');
      return;
    }

    if (historyChartList?.length === 0) {
      setChatId('');
    }
    setChatList(historyChartList);
  }, [historyChartList]);

  useEffect(() => {
    // 如果有流式输出正在进行，禁止切换到历史列表
    if (loading || abortController) {
      return;
    }

    if (historyChatId) {
      setChatId(historyChatId);
    }
  }, [historyChatId]);

  // 获取流
  const getStreamData = async (type: 'input' | 'form', content?: string) => {
    setIsUserScrolled(false);

    console.log('chatList', chatList);

    const list = [
      ...chatList,
      {
        type: 'question',
        content: (type === 'input' ? value : content)?.trim(),
      },
      {
        type: 'answer',
        loading: true,
        content: '',
      },
    ];

    setChatList(list);

    const index = list.length - 1;

    // 创建一个新的 AbortController 实例
    const controller = new AbortController();
    setAbortController(controller);

    try {
      const isNewChat = chatList.length === 0;
      const sessionName = isNewChat ? content || value : undefined;
      const response = await fetch('/app/ai-chat/proxy/aiCreatePrescription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          Connection: 'keep-alive',
        },
        body: JSON.stringify({
          chatId,
          personId: getAuthority()?.personBasicInfo?.personId,
          messages: [
            {
              role: 'user',
              content: content || value,
            },
          ],
          stream: true,
          // 更新chatType
          // chatType: 'dd5e12db-4c51-4a8c-a5fb-d5ec52264800',
          chatType: '3edc1b2c-e7f9-47ee-a6db-d33a5e95fd28',
          llmType, // 灵山大模型：ls_model,惠山大模型：hs_model,
          ...(isNewChat && sessionName && { sessionName }), // 只在新对话时添加sessionName
        }),
        signal: controller.signal, // 添加 signal 属性来支持中止
        credentials: 'include', // 确保带上凭证信息
      });

      if (!response.ok) {
        if ([401, 403, 504].includes(response.status)) {
          location.href = `/aiChat?showLogin=${dayjs().valueOf()}`;
        }
        message.error('服务器繁忙');
        setAbortController(null);
        return;
      }

      for await (const chunk of XStream({
        readableStream: response.body || new ReadableStream(),
      })) {
        if (!chunk?.data) {
          setLoading(false);
          setAbortController(null);
          break;
        }

        const obj = JSON.parse(chunk?.data);
        // 心跳数据（JSON 数组包裹）
        if (Array.isArray(obj)) {
          const heartbeat = obj[0]?.data;
          if (heartbeat === ':heartbeat\n\n') {
            // eslint-disable-next-line no-continue
            continue; // 跳过心跳
          }
        }
        const _text = obj.resultObject.replace(/\n/g, '\\n');
        const resultObject = JSON.parse(_text);
        const choicesItem = resultObject?.choices[0];
        if (resultObject?.session_id && resultObject?.session_id !== chatId) {
          setChatId(resultObject?.session_id);
        }

        if (choicesItem?.finish_reason === 'stop') {
          setLoading(false);
          setAbortController(null);
          list[index].done = true;
          // 刷新历史对话列表
          if (!chatId) {
            onLoadHistoryList();
          }

          break;
        }

        const content = choicesItem?.delta?.content;

        list[index].loading = false;
        list[index].content += content;
        setChatList([...list]);
      }
    } catch (error: any) {
      message.error(error);
      if (error.name === 'AbortError') {
        list[index].loading = false;
        setChatList([...list]);
      } else {
        list[index].loading = false;
        list[index].content += '服务器繁忙。';
        setChatList([...list]);
        setLoading(false);
        message.error('服务器繁忙');
      }
      setAbortController(null);
    }
  };

  // 新增：用于中止请求的函数
  const abortRequest = () => {
    if (abortController) {
      abortController.abort(); // 中止请求
    }
    setLoading(false);
    if (Array.isArray(chatList) && chatList.length > 0) {
      chatList[chatList.length - 1].loading = false;
      setChatList([...chatList]);
    }
  };

  // 滚动到底部的函数
  const scrollToBottom = () => {
    if (chatListRef.current) {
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

  // // 开启新对话
  // const onAddChat = async () => {
  //   if (abortController) {
  //     await abortController.abort(); // 中止请求
  //   }
  //   setChatList([]);
  //   setChatId('');
  //   setLoading(false);
  // };

  // 底部输入框提交
  const handleSend = () => {
    getStreamData('input');
    setValue('');
    setLoading(true);
  };

  return (
    <div className="aiIntelligentPrescriptionWrap">
      <div className="mainCom">
        <div className="topCom" ref={chatListRef}>
          <div className="welcomeTitle">
            <img src={titleLeft} alt="" />
            你已进入智能开方
            <img src={titleRight} alt="" />
          </div>
          {/* 聊天列表 */}
          <div className="chat-list" onScroll={handleScroll}>
            {chatList?.length === 0 && (
              <>
                <AiHeader
                  title="智能开方"
                  content="仅依据您提供的症状、舌脉等信息，结合《黄帝内经》《伤寒论》等经典及现行国标证候术语，输出“辨证思路+参考处方+调护建议”。"
                />
                <SampleDataCardList txtName="智能开方" llmType={llmType} onCardClick={onCardClick} />
              </>
            )}
            <div className="chat-list-content content-wrap">
              {chatList.map((item: any, index: number) => {
                const _content = item.content.replace(/\\n/g, '\n');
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
                          {/* 深度思考（本期2025年08月暂且不上线） */}
                          {/* {item.type === 'answer' && <Thinking />} */}
                        </>
                      }
                      content={
                        <>
                          {/* ReactMarkdown渲染的内容 */}
                          <div className="markdown-body">
                            <ReactMarkdown
                              // 解析表格
                              remarkPlugins={[remarkGfm]}
                              // 解析代码块
                              rehypePlugins={[rehypeRaw]}
                            >
                              {_content}
                            </ReactMarkdown>
                          </div>
                          {(index < chatList.length - 1 || (index === chatList.length - 1 && !loading)) &&
                            item.type === 'answer' && (
                              <Alert
                                showIcon
                                icon={<WarningFilled />}
                                style={{ marginTop: '15px' }}
                                message="本助手仅提供中医病历书写建议，所有处方须由执业医师在系统中电子签名后方可生效；急重症请立即线下就医。"
                                type="warning"
                              />
                              // eslint-disable-next-line indent
                            )}
                        </>
                      }
                      style={{ marginBottom: 20 }}
                    />
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bottomCom">
          {/* 退出提醒 */}
          <div className={`quitRoomBtn ${model}`}>
            <div className="left">
              <img src={themeImg.iconRecord} alt="" />
              智能开方
            </div>
            <Button
              type="link"
              onClick={() => {
                onCallback(false);
                setChatList([]);
                setValue('');
                setLoading(false);
                setAbortController(null);
                setChatId('');
              }}
            >
              退出
            </Button>
          </div>

          {/* 输入框 */}
          <div className="send-input">
            <Sender
              maxLength={1000}
              style={{ backgroundColor: '#fff' }}
              loading={loading}
              value={value}
              placeholder="海量健康养生知识，对话获取您的专属建议"
              onChange={(v: any) => {
                setValue(v);
              }}
              onSubmit={() => {
                handleSend();
              }}
              onCancel={() => {
                abortRequest();
              }}
              autoSize={{ minRows: 1, maxRows: 4 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
