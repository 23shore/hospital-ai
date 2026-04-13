import './index.less';
import './markdown.less'; // 覆盖markdown的样式

// 资源--无主题色
import logoUniversity from '@/assets/image/AIChat/logoUniversity.png';
import userAvatar from '@/assets/image/AIChat/userAvatar.png';
import defaultAvatar from '@/assets/image/AIChat/defaultAvatar.png';
import { getThemeImg } from '@/pages/aiChat/theme';
import { useSearchParams } from 'umi';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import LoginDialog from './components/LoginDialog';
import { Avatar, Button, ConfigProvider, Dropdown, Layout, message, Space } from 'antd';
import { CaretDownOutlined, FileTextOutlined, InfoCircleOutlined, MessageOutlined, RollbackOutlined } from '@ant-design/icons';
import UserAvatar from '@/components/UserAvatar';
import { Bubble, Sender, XStream } from '@ant-design/x';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import 'github-markdown-css/github-markdown-light.css';

import LeftSider from './components/LeftSider';
import RobotTip from './components/RobotTip';
import LinkGroup from './components/LinkGroup';
import AiConsultingRoom from './components/AiConsultingRoom';
import AiPreConsultingRoom from './components/AiPreConsultingRoom';
import { clearAuthority, getAuthority } from '@/utils/authority';
import ChatHistory from './components/ChatHistory';
import ContactUs from './components/ContactUs';
import FooterTip from './components/FooterTip';
import { getThemeColor } from './theme';
import { logOut } from '@/utils/login';
import AiStandardRoom from './components/AiStandardRoom';
import MedicalRecord from './components/MedicalRecord';
import AiIntelligentPrescription from './components/AiIntelligentPrescription';
import QuitConsultingCard from './components/QuitConsultingCard';
import { useModel } from '@/hooks';
import RecordSlider from './components/RecordSlider';
import AiSelfTest, { AiSelfTestRef } from './components/AiSelfTest';
import { addKnowledgeClinicRelation, checkMedicalIntention } from '@/services/AIChat';
import PrescriptionTable from './components/PrescriptionTable';
// import AiKangyang from './components/AiKangyang';
// 智能导诊
import AiGuideMedical from './components/AiGuideMedical';
// import Thinking from './components/Thinking';

export default function AIChat() {
  const [searchParams, setSearchParams] = useSearchParams();

  // 模型
  const [model]: any = useModel();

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
  const [showMask, setShowMask] = useState<boolean>(false);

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

  // 方剂列表弹框
  const [prescriptionVisible, setPrescriptionVisible] = useState<boolean>(false);
  const [prescriptionKey, setPrescriptionKey] = useState<string>('');

  // 最新一条消息是否展示AI诊室快捷入口
  const [showTagName, setShowTagName] = useState<boolean>(false);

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
    // {
    //   name: '智能康养',
    //   component: AiKangyang,
    //   code: 'aiKangyang',
    // },
    {
      name: '智能导诊',
      component: AiGuideMedical,
      code: 'aiGuideMedical',
    },
  ];

  // 判断是否登录
  useEffect(() => {
    // if (!getAuthority()?.cookie) {
    //   setShowMask(true);
    // }
    console.log('getAuthority', getAuthority());
  }, []);

  useEffect(() => {
    if (searchParams.get('showLogin')) {
      setShowLogin(true);
      setShowMask(true);
    } else {
      setShowMask(false);
    }
  }, [searchParams.get('showLogin')]);

  // 监听主题切换
  useEffect(() => {
    document.title = modelList.find(item => item.model === model)?.name || '小杏仁灵山大模型';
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

    try {
      const isNewChat = chatList.length === 0;
      const sessionName = isNewChat ? content || value : undefined;
      const response = await fetch('/app/ai-chat/proxy/completions', {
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

      setShowTagName(false);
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
        const _text = obj.resultObject.replace(/\n/g, '\\n');
        const resultObject = JSON.parse(_text);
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
          // 判断是否有就医意向
          checkMedicalIntentionApi(chatId || resultObject?.session_id);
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

  // 判断是否有就医意向
  const checkMedicalIntentionApi = async (sessionId: string) => {
    const res: any = await checkMedicalIntention({ sessionId });
    if (res.resultCode === '0') {
      setShowTagName(res.resultObject === 1);
      // 滑到最底部（延迟执行，等页面渲染结束之后）
      const scrollTimer = setTimeout(() => {
        scrollToBottom();
        clearTimeout(scrollTimer);
      }, 100);
    } else {
      setShowTagName(false);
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
    setShowTagName(false);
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
      if (loading) {
        message.warning('请等待当前对话结束');
        return;
      }
      setShowTagName(false);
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

  // 方剂快速问答
  const handlePrescriptionSend = (prescriptionName: string) => {
    getStreamData('form', prescriptionName);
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

  const getKnowledgeClinicRelation = (messageId: string) => {
    if (!chatId) return;
    addKnowledgeClinicRelation({
      messageId, // 知识问答节点的消息id
      sessionId: chatId, // 知识问答会话id
      personId: getAuthority()?.personBasicInfo?.personId, // 用户id
      currentStatus: 1, // 当前状态：1-有效，9-无效
    })
      .then((res: any) => {
        if (res.resultCode === '0') {
          setSessionId(res.resultObject.sessionId); // 与当前点击的知识问答节点关联起来的AI诊室的会话id
          setMessageId(res.resultObject.messageId); // 当前点击的知识问答节点的消息id
          if (!messageId) {
            chatList[chatList.length - 1].messageId = res.resultObject.messageId; // 当前点击的知识问答节点的消息id
            chatList[chatList.length - 1].tagName = 'aiRoom'; // 当前点击的知识问答节点的消息id
            setChatList([...chatList]);
          }
        } else {
          message.error(res.resultMsg || '服务器异常，请联系管理员');
        }
      })
      .catch(() => {
        message.error('接口异常');
      });
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: getThemeColor().colorPrimary,
          colorInfo: getThemeColor().colorInfo,
        },
      }}
    >
      <div className="ai-chat-page">
        {(!getAuthority()?.cookie || showMask) && (
          <div
            className="not-login-mask"
            onClick={() => {
              setShowLogin(true);
            }}
          />
        )}

        {/* 左边侧边栏 */}
        <LeftSider />

        {/* 右边主体 */}
        <Layout className="page-right-layout">
          <div
            className={`page-right ${model} ${!showContactUs ? 'showHistory' : ''}`}
            style={{ overflowY: iframeUrl || aiCustomRoom ? 'auto' : 'hidden' }}
          >
            <div className="right-header content-wrap">
              <div className="logo-group">
                {/* <img className="logo" src={logoUniversity} alt="" /> */}
              </div>
              <div className="action-group">
                {(iframeUrl || aiCustomRoom) && (
                  <Button
                    className="noBorder-btn"
                    shape="round"
                    icon={<RollbackOutlined />}
                    onClick={() => {
                      setSessionId('');
                      setMessageId('');
                      setIframeUrl('');
                      setAiCustomRoom(false);
                      setCustomComponent({});
                      // 清空历史对话id
                      setHistoryChatId('');
                      // 清空历史对话
                      setOtherChatList([]);
                      // 关闭历史对话窗口
                      setShowHistory(false);
                      setShowRecordSlider(false);
                    }}
                  >
                    返回
                  </Button>
                )}
                {getAuthority().cookie && (
                  <Button
                    className="noBorder-btn"
                    shape="round"
                    icon={<FileTextOutlined />}
                    onClick={() => {
                      setShowHistory(true);
                      setShowContactUs(false);
                    }}
                  >
                    历史对话
                  </Button>
                )}
                {/* <Button
                  className="noBorder-btn"
                  shape="round"
                  icon={<InfoCircleOutlined />}
                  onClick={() => {
                    setShowHistory(false);
                    setShowContactUs(true);
                  }}
                >
                  联系我们
                </Button> */}
                {getAuthority().cookie ? (
                  <Dropdown
                    menu={{
                      items: [
                        // {
                        //   key: '1',
                        //   label: getAuthority()?.userName,
                        // },
                        {
                          key: '1',
                          label: (
                            <Button
                              type="link"
                              style={{ color: '#333' }}
                              onClick={() => {
                                logOut();
                              }}
                            >
                              退出登录
                            </Button>
                          ),
                        },
                      ],
                    }}
                  >
                    <Avatar size={40} src={defaultAvatar} />
                  </Dropdown>
                ) : (
                  <Button type="link" onClick={() => setShowLogin(true)}>
                    登录
                  </Button>
                )}

                {/* <Avatar size={40} src={defaultAvatar} /> */}
              </div>
            </div>

            <div
              className={`right-content ${chatList?.length === 0 && !iframeUrl && !aiCustomRoom ? 'right-content-nodata' : ''}`}
            >
              {iframeUrl && (
                <div className="iframe-wrap">
                  <iframe title="中医科研助手" className="iframe" src={`${iframeUrl}`} />
                </div>
              )}

              {aiCustomRoom && <div className="iframe-wrap">{renderComponent()}</div>}

              {!iframeUrl && !aiCustomRoom && (
                <>
                  <div className={`chat-wrap ${chatList?.length > 0 ? 'chat-list-content' : 'chat-list-nodata'}`}>
                    <div className="chat-list" ref={chatListRef} onScroll={handleScroll}>
                      {chatList?.length === 0 && (
                        <Fragment>
                          <RobotTip />
                          <div className="content-wrap">
                            {/* <LinkGroup
                              position="top"
                              onCallback={(param: string) => {
                                // 关闭历史对话
                                setShowHistory(false);
                                setShowRecordSlider(false);
                                if (typeof param === 'string' && param.indexOf('http') > -1) {
                                  setIframeUrl(param);
                                } else {
                                  setCustomComponent(param);
                                  setAiCustomRoom(true);
                                }
                              }}
                            /> */}
                          </div>
                        </Fragment>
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
                                          prescriptionname: (props: any) => {
                                            // 如果没有 children，直接返回 null
                                            if (!props.children) {
                                              return null;
                                            }
                                            return (
                                              <div
                                                className={`prescription-name ${model}`}
                                                onClick={() => {
                                                  handlePrescriptionSend(props.children);
                                                }}
                                              >
                                                {props.children}
                                              </div>
                                            );
                                          },
                                          prescriptionmore: (props: any) => {
                                            // 如果没有 children，直接返回 null
                                            if (!props.children) {
                                              return null;
                                            }
                                            return (
                                              <div
                                                className={`prescription-more ${model}`}
                                                onClick={() => {
                                                  setPrescriptionVisible(true);
                                                  setPrescriptionKey(props.children);
                                                }}
                                              >
                                                查看更多
                                              </div>
                                            );
                                          },
                                        }}
                                      >
                                        {_content}
                                      </ReactMarkdown>
                                    </div>
                                  </>
                                }
                                footer={
                                  <>
                                    {/* 荣磊：第一期先固定在底部，因为大模型无法区分对话类型是病症 */}
                                    {item.type === 'answer' && (item.tagName === 'aiRoom' || (!loading && showTagName)) && (
                                      <QuitConsultingCard
                                        model={model}
                                        onClick={async () => {
                                          console.log(item.messageId);
                                          await getKnowledgeClinicRelation(item.messageId);
                                          setAiCustomRoom(true);
                                          // 关闭历史对话
                                          setShowHistory(false);
                                          setCustomComponent({
                                            icon: themeImg.aiConsultingRoom,
                                            title: 'AI诊室',
                                            code: 'aiConsultingRoom',
                                            type: 'component',
                                            llmType: 'zs_model',
                                          });
                                        }}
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
                                  setSearchParams({ model: item.model });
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
                        autoSize={{ minRows: 4, maxRows: 4 }}
                      />
                    </div>

                    {chatList.length > 0 && (
                      <div className="footer-tip">服务生成的所有内容均由人工智能模型生成，内容仅供参考</div>
                    )}

                    {/* {chatList.length === 0 && (
                      <div className="content-wrap">
                        <LinkGroup
                          position="bottom"
                          onCallback={(param: string) => {
                            // 关闭历史对话
                            setShowHistory(false);
                            setShowRecordSlider(false);
                            if (typeof param === 'string' && param.indexOf('http') > -1) {
                              setIframeUrl(param);
                            } else {
                              setCustomComponent(param);
                              setAiCustomRoom(true);
                            }
                          }}
                        />
                      </div>
                    )} */}
                  </div>
                  {chatList.length === 0 && <FooterTip />}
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

        {/* 登录1 */}
        {showLogin && <LoginDialog onClose={() => setShowLogin(false)} />}
        {prescriptionVisible && (
          <PrescriptionTable
            prescriptionKey={prescriptionKey}
            onCancel={() => setPrescriptionVisible(false)}
            onSend={handlePrescriptionSend}
          />
        )}
      </div>
    </ConfigProvider>
  );
}
