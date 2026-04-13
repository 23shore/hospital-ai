import './index.less';
import '@/pages/aiChat/markdown.less'; // 覆盖markdown的样式

// 资源--无主题色
import userAvatar from '@/assets/image/AIChat/userAvatar.png';
import { getThemeImg, getThemeColor } from '@/pages/aiChat/theme';
import { useSearchParams } from 'umi';
import React, { useEffect, useRef, useState } from 'react';
import LoginDialog from '@/pages/aiChat/components/LoginDialog';
import { Button, ConfigProvider, Layout, message, Space } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import UserAvatar from '@/components/UserAvatar';
import { Bubble, Sender, XStream } from '@ant-design/x';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import 'github-markdown-css/github-markdown-light.css';

import RobotTip from '@/pages/aiChat/components/RobotTip';
import AiConsultingRoom from '@/pages/aiChat/components/AiConsultingRoom';
import AiPreConsultingRoom from '@/pages/aiChat/components/AiPreConsultingRoom';
import { clearAuthority, getAuthority } from '@/utils/authority';
import ChatHistory from '@/pages/aiChat/components/ChatHistory';
import ContactUs from '@/pages/aiChat/components/ContactUs';
import AiStandardRoom from '@/pages/aiChat/components/AiStandardRoom';
import MedicalRecord from '@/pages/aiChat/components/MedicalRecord';
import AiIntelligentPrescription from '@/pages/aiChat/components/AiIntelligentPrescription';
import RecordSlider from '@/pages/aiChat/components/RecordSlider';
import AiSelfTest, { AiSelfTestRef } from '@/pages/aiChat/components/AiSelfTest';
import { getLargeModelQuestion } from '@/services/AIChat';
// import Thinking from './components/Thinking';

export default function AIChat() {
  const [searchParams] = useSearchParams();

  // 模型
  // const [model]: any = useModel();
  const [model] = useState<string>('lingShan');

  const themeImg = getThemeImg();

  // 聊天列表ref
  const chatListRef = useRef<HTMLDivElement>(null);

  // 新增：用于存储 AbortController 实例的状态
  const [abortController, setAbortController] = useState<any>(null);

  // 新增状态：记录用户是否手动滚动
  const [isUserScrolled, setIsUserScrolled] = useState<boolean>(false);

  // 历史对话ref
  const chatHistoryRef = useRef<any>(null);
  // AiSelfTest组件ref
  const aiSelfTestRef = useRef<AiSelfTestRef>(null);

  // 显示历史对话
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // 显示联系方式
  const [showContactUs, setShowContactUs] = useState<boolean>(false);

  // 展示mask
  const [, setShowMask] = useState<boolean>(false);

  // 显示登录
  const [showLogin, setShowLogin] = useState<boolean>(false);

  const [value, setValue] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);

  // 显示分析
  const [showRecordSlider, setShowRecordSlider] = useState<boolean>(false);

  // const [chatId, setChatId] = useState<string>(
  //   crypto.randomUUID() || 'e7fe0e5f49e44f35a2cdbab5c363acb4',
  // );

  // 当前对话id
  const [chatId, setChatId] = useState<string>('');

  // 对话列表
  const [chatList, setChatList] = useState<any>([]);

  // 历史对话id
  const [historyChatId, setHistoryChatId] = useState<string>('');

  // 其他板块的历史对话列表
  const [otherChatList, setOtherChatList] = useState<any>([]);

  // iframe地址
  const [iframeUrl, setIframeUrl] = useState<string>('');

  // AI诊室、质控等chat类别业务
  const [aiCustomRoom, setAiCustomRoom] = useState<boolean>(false);

  // 当前进入的业务组件对象，比如：AI诊室、审方、开方、病例等
  const [customComponent, setCustomComponent] = useState<any>({});

  // 当前进入的业务组件id
  const [sessionId, setSessionId] = useState<string>('');

  // 当前点击的知识问答的某一个消息id
  const [messageId, setMessageId] = useState<string>('');

  // 是否需要滚动到底部
  const [scrollFlag, setScrollFlag] = useState<boolean>(false);

  // 深度思考
  // const [thinking, setThinking] = useState<boolean>(false);

  // 模型列表
  const modelList = [
    {
      name: '小杏仁灵山大模型',
      model: 'lingShan',
    },
    {
      name: '小杏仁素山大模型',
      model: 'suShan',
    },
  ];

  // 菜单列表
  const menuList = [
    {
      name: '智能开方',
      component: AiIntelligentPrescription,
      code: 'aiProgramme',
    },
    {
      name: '智能审方',
      component: AiStandardRoom,
      code: 'aiStandardRoom#2',
    },
    {
      name: '病历质控',
      component: AiStandardRoom,
      code: 'aiStandardRoom#1',
    },
    {
      name: 'AI诊室',
      component: AiConsultingRoom,
      code: 'aiConsultingRoom',
    },
    {
      name: '体质自测',
      component: AiSelfTest,
      code: 'aiSelfTest',
    },
    {
      name: '预问诊',
      component: AiPreConsultingRoom,
      code: 'aiPreConsultingRoom',
    },
    {
      title: '智能开方',
      component: AiStandardRoom,
      code: 'aiProgramme',
    },
    {
      name: '病历书写',
      component: MedicalRecord,
      code: 'medicalRecord',
    },
  ];

  // 判断是否登录
  useEffect(() => {
    // if (!getAuthority()?.cookie) {
    //   setShowMask(true);
    // }
    console.log('getAuthority', getAuthority());
  }, []);

  // 判断url中是否含有id 展示对话详情
  useEffect(() => {
    if (searchParams.get('id')) {
      getDetail();
    }
  }, [searchParams.get('id')]);

  useEffect(() => {
    if (searchParams.get('showLogin')) {
      setShowLogin(true);
      setShowMask(true);
    } else {
      setShowMask(false);
    }
  }, [searchParams.get('showLogin')]);

  // 查看对话详情
  const getDetail = () => {
    message.loading('加载中...', 0);
    getLargeModelQuestion({ sessionId: searchParams.get('id') }).then((res: any) => {
      const { resultCode, resultObject, resultMsg } = res;
      message.destroy();
      if (resultCode === '0') {
        const { list } = resultObject;
        if (Array.isArray(list)) {
          const arr = list.map((item: any) => {
            return {
              ...item,
              content: item.message,
            };
          });
          onSelectChat(arr);
        }
      } else {
        message.error(resultMsg);
      }
    });
  };

  // 监听主题切换
  useEffect(() => {
    document.title = modelList.find(item => item.model === model)?.name || '灵山中医大模型';
  }, [model]);

  useEffect(() => {
    if (!isUserScrolled) {
      scrollToBottom();
    }
  }, [chatList]);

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

    console.log(searchParams.get('SESSIONID'), searchParams.get('SESSION'), '222');
    try {
      const isNewChat = chatList.length === 0;
      const sessionName = isNewChat ? content || value : undefined;
      const response = await fetch('/app/ai-chat/proxy/completionsGx', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          Connection: 'keep-alive',
        },
        body: JSON.stringify({
          chatId,
          personId: searchParams.get('SESSIONID'),
          messages: [
            {
              role: 'user',
              content: content || value,
            },
          ],
          stream: true,
          chatType: '',
          llmType: 'wd_model',
          ...(isNewChat && sessionName && { sessionName }), // 只在新对话时添加sessionName
        }),
        signal: controller.signal, // 添加 signal 属性来支持中止
        credentials: 'include', // 确保带上凭证信息
      });

      if (!response.ok) {
        if ([401, 403, 504].includes(response.status)) {
          setChatList([]);
          setLoading(false);
          setShowMask(true);
          clearAuthority();
          setShowLogin(true);
          message.error('请登录');
          return;
        }
        message.error('服务器繁忙');
        return;
      }

      for await (const chunk of XStream({
        readableStream: response.body || new ReadableStream(),
      })) {
        if (!chunk?.data) {
          setLoading(false);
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
        const resultObject = JSON.parse(obj.resultObject);
        const choicesItem = resultObject?.choices[0];
        if (resultObject?.session_id && resultObject?.session_id !== chatId) {
          setChatId(resultObject?.session_id);
        }

        if (choicesItem?.finish_reason === 'stop') {
          setLoading(false);
          if (!chatId && showHistory) chatHistoryRef.current?.getList();
          list[index].done = true;
          // 滑到最底部（延迟执行，等页面渲染结束之后）
          const scrollTimer = setTimeout(() => {
            scrollToBottom();
            clearTimeout(scrollTimer);
          }, 100);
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

  // 开启新对话
  const onAddChat = async () => {
    if (abortController) {
      await abortController.abort(); // 中止请求
    }
    setChatList([]);
    setChatId('');
    setLoading(false);
  };

  // 选择历史对话
  const onSelectChat = (arr: any) => {
    setIframeUrl('');
    if (aiCustomRoom) {
      setOtherChatList(arr);
      if (Array.isArray(arr) && arr.length > 0) {
        setHistoryChatId(arr[0].sessionId);
      }
    } else {
      setChatList(arr);
      if (Array.isArray(arr) && arr.length > 0) {
        setChatId(arr[0].sessionId);
      }
    }
  };

  // 底部输入框提交
  const handleSend = () => {
    getStreamData('input');
    setValue('');
    setLoading(true);
  };

  const renderComponent = () => {
    const component = menuList.find(item => item.code === customComponent?.code);
    if (component) {
      // 如果是AiSelfTest组件，需要传入ref
      if (customComponent?.code === 'aiSelfTest') {
        return (
          <AiSelfTest
            ref={aiSelfTestRef}
            historyChatId={historyChatId}
            // 历史对话列表
            historyChartList={otherChatList}
            onLoadHistoryList={() => {
              if (showHistory) {
                chatHistoryRef.current?.getList();
              }
            }}
            onCallback={(bool: boolean) => {
              setAiCustomRoom(bool);
              setCustomComponent({});
              // 滑到最底部（延迟执行，等页面渲染结束之后）
              const scrollTimer = setTimeout(() => {
                scrollToBottom();
                clearTimeout(scrollTimer);
              }, 100);
            }}
          />
        );
      }

      return (
        <component.component
          type={customComponent?.code}
          sessionId={sessionId} // 点击AI诊室卡片进去时，需要带入当前AI诊室的会话id传进去，用已绑定的会话id聊天
          messageId={messageId} // 知识问答的消息id
          // 历史对话的会话id
          historyChatId={historyChatId}
          // 历史对话列表
          historyChartList={otherChatList}
          onLoadHistoryList={() => {
            if (showHistory) {
              chatHistoryRef.current?.getList();
            }
          }}
          onRecordSlider={(messageId: string, flag: boolean) => {
            setShowContactUs(false);
            setShowHistory(false);
            setShowRecordSlider(true);
            setMessageId(messageId);
            setScrollFlag(flag);
          }}
          onCallback={(bool: boolean) => {
            setAiCustomRoom(bool);
            setCustomComponent({});
            setShowRecordSlider(false);
            setShowHistory(false);
            setSessionId('');
            setMessageId('');
            if (!bool) {
              // 清空历史对话id
              setHistoryChatId('');
              // 清空历史对话
              setOtherChatList([]);
            }
            // 滑到最底部（延迟执行，等页面渲染结束之后）
            const scrollTimer = setTimeout(() => {
              scrollToBottom();
              clearTimeout(scrollTimer);
            }, 100);
          }}
        />
      );
    }
    return null;
  };

  // 注释掉暂时不使用的函数
  // const getKnowledgeClinicRelation = (messageId: string) => {
  //   if (!chatId) return;
  //   addKnowledgeClinicRelation({
  //     messageId, // 知识问答节点的消息id
  //     sessionId: chatId, // 知识问答会话id
  //     personId: getAuthority()?.personBasicInfo?.personId, // 用户id
  //     currentStatus: 1, // 当前状态：1-有效，9-无效
  //   })
  //     .then((res: any) => {
  //       if (res.resultCode === '0') {
  //         setSessionId(res.resultObject.sessionId); // 与当前点击的知识问答节点关联起来的AI诊室的会话id
  //         setMessageId(res.resultObject.messageId); // 当前点击的知识问答节点的消息id
  //         if (!messageId) {
  //           chatList[chatList.length - 1].messageId = res.resultObject.messageId; // 当前点击的知识问答节点的消息id
  //           chatList[chatList.length - 1].tagName = 'aiRoom'; // 当前点击的知识问答节点的消息id
  //           setChatList([...chatList]);
  //         }
  //       } else {
  //         message.error(res.resultMsg || '服务器异常，请联系管理员');
  //       }
  //     })
  //     .catch(() => {
  //       message.error('接口异常');
  //     });
  // };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: getThemeColor().colorPrimary,
          colorInfo: getThemeColor().colorInfo,
        },
      }}
    >
      <div className="ai-chat-page-for-ezgen">
        {/* {(!getAuthority()?.cookie || showMask) && (
          <div
            className="not-login-mask"
            onClick={() => {
              setShowLogin(true);
            }}
          />
        )} */}

        {/* 右边主体 */}
        <Layout className="page-right-layout">
          <div
            className={`page-right ${model} ${!showContactUs ? 'showHistory' : ''} background-color-transparent`}
            style={{ overflowY: iframeUrl || aiCustomRoom ? 'auto' : 'hidden' }}
          >
            <div className="right-content">
              {iframeUrl && (
                <div className="iframe-wrap">
                  <iframe title="中医科研助手" className="iframe" src={`${iframeUrl}`} />
                </div>
              )}

              {aiCustomRoom && <div className="iframe-wrap">{renderComponent()}</div>}

              {!iframeUrl && !aiCustomRoom && (
                <>
                  <div className={`chat-wrap ${chatList?.length > 0 ? 'chat-list-content' : ''}`}>
                    <div className="chat-list" ref={chatListRef} onScroll={handleScroll}>
                      {chatList?.length === 0 && <RobotTip text="我是医健科研大模型，关于医学医药问题都可以问我哟！" />}
                      <div className="chat-list-content content-wrap">
                        {chatList.map((item: any, index: number) => {
                          return (
                            <span key={`bubble-${index}`}>
                              <Bubble
                                className={`${item.type === 'answer' ? 'robot-bubble' : 'user-bubble'} ${model}`}
                                loading={item.loading}
                                avatar={
                                  item.type === 'answer' ? (
                                    <UserAvatar src={themeImg.robotAvatar} />
                                  ) : (
                                    <UserAvatar src={userAvatar} />
                                  )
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
                                    <div className="markdown-body">
                                      <ReactMarkdown
                                        // 解析表格
                                        remarkPlugins={[remarkGfm]}
                                        // 解析代码块
                                        rehypePlugins={[rehypeRaw]}
                                        components={{
                                          // 自定义删除线渲染 - 将删除线渲染为普通文本，产品侧说要保留两个~
                                          del({ children, ...props }) {
                                            return <span {...props}>~{children}~</span>;
                                          },
                                        }}
                                      >
                                        {item.content}
                                      </ReactMarkdown>
                                    </div>
                                  </>
                                }
                                // footer={
                                //   <>
                                //     {/* 荣磊：第一期先固定在底部，因为大模型无法区分对话类型是病症 */}
                                //     {item.type === 'answer' &&
                                //       (item.tagName === 'aiRoom' ||
                                //         (!loading && index === chatList.length - 1 && item.tagName !== 'aiRoom')) && (
                                //         <QuitConsultingCard
                                //           model={model}
                                //           onClick={async () => {
                                //             console.log(item.messageId);
                                //             await getKnowledgeClinicRelation(item.messageId);
                                //             setAiCustomRoom(true);
                                //             // 关闭历史对话
                                //             setShowHistory(false);
                                //             setCustomComponent({
                                //               icon: themeImg.aiConsultingRoom,
                                //               title: 'AI诊室',
                                //               code: 'aiConsultingRoom',
                                //               type: 'component',
                                //               llmType: 'zs_model',
                                //             });
                                //           }}
                                //         />
                                //       )}
                                //   </>
                                // }
                                style={{ marginBottom: 20 }}
                              />
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="send-input content-wrap" style={{ paddingTop: chatList.length === 0 ? 20 : 40 }}>
                      {chatList.length !== 0 && (
                        <Button
                          className="btn-add"
                          shape="round"
                          size="small"
                          onClick={() => {
                            onAddChat();
                          }}
                        >
                          <MessageOutlined />
                          开启新对话
                        </Button>
                      )}

                      <div className="btn-wrap">
                        <Space>
                          {/* <Button
                            className={`model-btn  ${thinking ? 'active' : ''}`}
                            type={thinking ? 'primary' : 'default'}
                            shape="round"
                            size="small"
                            onClick={() => {
                              setThinking(!thinking);
                            }}
                          >
                            <img src={themeImg.thinkingOpen} style={{ width: 16, height: 16 }} alt="" />
                            深度思考
                          </Button> */}
                          {/* 下拉选择模型 */}
                          {/* <Dropdown
                            menu={{
                              items: modelList.map((item: any) => ({
                                key: item.model,
                                label: item.name,
                                onClick: () => {
                                  document.title = item.name;
                                  setModel(item.model);
                                  // setSearchParams({ model: item.model });
                                  onAddChat();
                                },
                              })),
                            }}
                            trigger={['click']}
                          >
                            <Button className="model-btn active" type="primary" shape="round" size="small">
                              {modelList.find((item: any) => item.model === model)?.name}
                              <CaretDownOutlined />
                            </Button>
                          </Dropdown> */}
                        </Space>
                      </div>
                      <Sender
                        maxLength={1000}
                        style={{ backgroundColor: '#fff' }}
                        loading={loading}
                        value={value}
                        placeholder=""
                        onChange={(v: any) => {
                          setValue(v);
                        }}
                        onSubmit={() => {
                          handleSend();
                        }}
                        onCancel={() => {
                          abortRequest();
                        }}
                        autoSize={{ minRows: 4, maxRows: 4 }}
                      />
                    </div>
                    {chatList.length > 0 && (
                      <div className="footer-tip">服务生成的所有内容均由人工智能模型生成，内容仅供参考</div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 历史对话 */}
          {!showContactUs && (
            <ChatHistory
              ref={chatHistoryRef}
              collapsed={!showHistory}
              chatId={chatId}
              llmType={customComponent?.llmType || 'wd_model'}
              onClose={() => setShowHistory(false)}
              onSelect={onSelectChat}
              onClear={(sessionId: string) => {
                // 如果删除的是当前显示的会话，清空左侧会话记录
                if (chatId === sessionId) {
                  // 中止正在进行的请求
                  if (abortController) {
                    abortController.abort();
                  }
                  // 清空所有相关状态
                  setIframeUrl('');
                  setChatId('');
                  setChatList([]);
                  setLoading(false);
                  setValue('');
                  setIsUserScrolled(false);
                }
                // 如果是体质自测
                if (customComponent?.code === 'aiSelfTest') {
                  // 重置体质自测模块变量
                  if (aiSelfTestRef.current) {
                    const reportId = sessionId;
                    aiSelfTestRef.current.resetAllStates(reportId);
                  }
                }
                if (historyChatId === sessionId) {
                  setHistoryChatId('');
                  setOtherChatList([]);
                }
              }}
            />
          )}

          {/* 联系我们 */}
          {!showHistory && <ContactUs collapsed={!showContactUs} onClose={() => setShowContactUs(false)} />}

          {/* 分析 */}
          {showRecordSlider && !showHistory && !showContactUs && (
            <RecordSlider
              scrollToBottom={scrollFlag}
              messageId={messageId}
              collapsed={!showRecordSlider}
              onClose={() => setShowRecordSlider(false)}
            />
          )}
        </Layout>

        {/* 登录 */}
        {showLogin && <LoginDialog onClose={() => setShowLogin(false)} />}
      </div>
    </ConfigProvider>
  );
}
