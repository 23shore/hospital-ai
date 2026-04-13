// 预问诊
import { getThemeImg } from '@/pages/aiChat/theme';
import React, { useEffect, useRef, useState } from 'react';
import { Button, Input, message, Progress, Space } from 'antd';
import UserAvatar from '@/components/UserAvatar';
import { Bubble, Sender, XStream } from '@ant-design/x';
import { useModel } from '@/hooks';
import { hideBr, splitFlowContent } from '@/utils/common';
import { searchProcess } from '@/services/AIChat';
import { getFamilyMembers } from '@/services/family';
import dayjs from 'dayjs';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import 'github-markdown-css/github-markdown-light.css';
import SampleDataCardList from '../SampleDataCardList';

import { getAuthority } from '@/utils/authority';
import LoadingStopIcon from '../AiConsultingRoom/LoadingStopIcon';
import UserSelectButton from '../AiConsultingRoom/UserSelectButton';
import AiHeader from '../AiHeader';
// import UploadButtons from '../UploadButtons';
// import UploadFiles from '../UploadFiles';
import FilesRender from '../FilesRender';
// import Thinking from '../Thinking';

import './index.less';

// 素材
import titleLeft from '@/assets/image/AIChat/titleLeft.png';
import titleRight from '@/assets/image/AIChat/titleRight.png';
import userAvatar from '@/assets/image/AIChat/userAvatar.png';

export default function AiPreConsultingRoom(props: {
  historyChatId: string;
  // 历史对话列表
  historyChartList: any[];
  // 选择回调
  onCallback: (bool: boolean) => void;
  // 刷新历史对话列表
  onLoadHistoryList: () => void;
}) {
  const { historyChatId, historyChartList = [], onCallback, onLoadHistoryList } = props;

  // const [, setSearchParams] = useSearchParams();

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

  // 文件列表
  // const [fileList, setFileList] = useState<File[]>([]);

  // 当前选中的tab
  const valueTemp = useRef<string>('');
  const [activeList, setActiveList] = useState<string[]>([]);

  // 咨询人选择按钮ref
  const userSelectRef = useRef<any>(null);
  // 当前选中的人
  const [currentUser, setCurrentUser] = useState<any>({});

  // 咨询人-本人信息对象
  // eslint-disable-next-line
  const [myselfData, setMyselfData] = useState<any>({});
  // 是否正在查询咨询人本人信息
  const [myselfDataLoading, setMyselfDataLoading] = useState<boolean>(false);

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
  // 问询进度
  const [process, setProcess] = useState<number>(0);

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

    if (historyChartList?.length === 0) {
      setChatId('');
    } else if (historyChartList[0]?.familyId) {
      setCurrentUser({
        familyId: historyChartList[0]?.familyId,
        personName: historyChartList[0]?.familyPersonName,
        relationship: historyChartList[0]?.relationship,
      });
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
      setProcess(0);
      getSearchProcess(historyChatId);
    }
  }, [historyChatId]);

  // 获取流
  const getStreamData = async (type: 'input' | 'edit', content: string) => {
    setIsUserScrolled(false);
    // 重置内容缓冲区
    let currentBuffer = '';
    let apiName: string = '';
    let list: any[] = [];
    if (type === 'input') {
      apiName = 'app/preAsk/chatModelPreAsk';
      list = [
        ...chatList,
        {
          type: 'question',
          content,
          // fileInfoVOList: fileList.length > 0 ? fileList : undefined,
        },
        {
          type: 'answer',
          loading: true,
          content: '',
        },
      ];
    }
    if (type === 'edit') {
      apiName = '/app/ai-chat/proxy/editMessageCompletions';
      // 修改：删掉最后一个回答，重新拼修改的内容
      if (chatList[chatList.length - 1].type === 'answer') {
        chatList.pop();
      }
      // 修掉最后一个问题
      chatList.pop();
      // 重新拼修改的内容
      list = [
        ...chatList,
        {
          type: 'question',
          content,
          // fileInfoVOList: fileList.length > 0 ? fileList : undefined,
        },
        {
          type: 'answer',
          loading: true,
          content: '',
        },
      ];
    }

    setChatList(list);

    const index = list.length - 1;

    // 创建一个新的 AbortController 实例
    const controller = new AbortController();
    setAbortController(controller);

    try {
      const isNewChat = chatList.length === 0;
      let sessionName;
      if (isNewChat) {
        sessionName = content;
      }
      const response = await fetch(apiName, {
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
              content,
            },
          ],
          // fileInfoVOList: fileList.length > 0 ? fileList : undefined,
          familyId: currentUser?.familyId,
          stream: true,
          chatType: '',
          llmType: 'pre_ask',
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
        const resultObject = JSON.parse(obj.resultObject);
        const choicesItem = resultObject?.choices[0];
        if (resultObject?.session_id && resultObject?.session_id !== chatId) {
          setChatId(resultObject?.session_id);
        }

        if (choicesItem?.finish_reason === 'stop') {
          // 流结束时处理剩余的缓冲内容
          if (currentBuffer) {
            list[index].content += currentBuffer;
            currentBuffer = '';
          }
          setLoading(false);
          setAbortController(null);
          list[index].done = true;
          // 获取当前chat的进度
          getSearchProcess(chatId || resultObject?.session_id);
          // 刷新历史对话列表
          if (!chatId) {
            onLoadHistoryList();
          }
          break;
        }

        const content = choicesItem?.delta?.content;

        // 应用分割策略
        currentBuffer += content;
        const { renderablePart, bufferPart } = splitFlowContent(currentBuffer);
        if (renderablePart) {
          // 有新的可渲染内容，立即渲染
          list[index].loading = false;
          list[index].content += renderablePart;
          setChatList([...list]);
          currentBuffer = bufferPart;
        }
      }
    } catch (error: any) {
      message.error(error);
      if (error.name === 'AbortError') {
        // 中止时也要处理缓冲区内容
        if (currentBuffer) {
          list[index].content += currentBuffer;
          currentBuffer = '';
        }
        list[index].loading = false;
        setChatList([...list]);
      } else {
        // 错误时也要处理缓冲区内容
        if (currentBuffer) {
          list[index].content += currentBuffer;
          currentBuffer = '';
        }
        list[index].loading = false;
        list[index].content += '服务器繁忙。';
        setChatList([...list]);
        setLoading(false);
        message.error('服务器繁忙');
      }
      setAbortController(null);
    }
  };

  const getSearchProcess = async (chatId: string) => {
    if (!chatId) {
      return;
    }
    const res = await searchProcess({ chatId });
    console.log('res', res);
    if (res.resultCode === '0') {
      setProcess(res.resultObject || 0);
      // 设置一下滚动
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    } else {
      setProcess(0);
      message.error(res.resultMessage);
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

  // 开启新对话
  // const onAddChat = async () => {
  //   if (abortController) {
  //     await abortController.abort(); // 中止请求
  //   }
  //   setChatList([]);
  //   setChatId('');
  //   setLoading(false);
  // };

  const getSelfData = async () => {
    setMyselfDataLoading(true);
    const res = await getFamilyMembers({});
    setMyselfDataLoading(false);
    if (res.resultCode === '0') {
      // 把本人排在最前面
      const resList = res.resultObject || [];
      setMyselfData(resList?.find((item: any) => item.relationship === '本人') || {});
    }
  };

  // 底部输入框提交
  const handleSend = () => {
    // 检查是否有本人信息
    if (!currentUser?.familyId && !myselfData?.familyId) {
      message.warning('请先填写本人信息');
      userSelectRef.current?.setVisibleFormModal(true);
      userSelectRef.current?.setDoType('add');
      userSelectRef.current?.setCurrentSelectedUser({});
      setTimeout(() => {
        userSelectRef.current?.setIsDisabledSelfRelationship(true);
        userSelectRef.current?.setFieldsValue({
          relationship: '本人',
        });
        userSelectRef.current?.getSelfUserInfo();
      }, 100);
      return;
    }

    if (!currentUser?.familyId && myselfData?.familyId && (!myselfData?.weight || !myselfData?.height)) {
      message.warning('请先完善本人身高、体重信息');
      userSelectRef.current?.setDoType('edit');
      userSelectRef.current?.setCurrentSelectedUser(myselfData);
      userSelectRef.current?.setVisibleFormModal(true);
      setTimeout(() => {
        userSelectRef.current?.setIsDisabledSelfRelationship(true);
        userSelectRef.current?.setFieldsValue({
          relationship: '本人',
        });
      }, 100);
      return;
    }

    // 检查已选的人是否有身高体重
    if (currentUser?.familyId && (!currentUser?.weight || !currentUser?.height)) {
      userSelectRef.current?.setDoType('edit');
      userSelectRef.current?.setCurrentSelectedUser(currentUser);
      userSelectRef.current?.setVisibleFormModal(true);
      if (currentUser?.relationship === '本人') {
        setTimeout(() => {
          userSelectRef.current?.setIsDisabledSelfRelationship(true);
        }, 100);
      }
      message.warning('请先完善已选人的体重、身高信息');
      return;
    }

    getStreamData('input', value);
    setValue('');
    // setFileList([]);
    setLoading(true);
    setProcess(0);
    setActiveList([]);
    valueTemp.current = '';
  };

  const handleTabChange = (content: string) => {
    if (activeList.length === 0) {
      valueTemp.current = value;
    }
    let _activeList: string[] = [];
    if (activeList.includes(content)) {
      _activeList = activeList.filter(item => item !== content);
    } else {
      _activeList = [...activeList, content];
    }
    setActiveList(_activeList);
    setValue(`${valueTemp.current} ${_activeList.join('，')}`);
  };

  // 切换修改
  const onToggleEdit = (index: number, content?: string) => {
    const newChatList = [...chatList];
    newChatList[index].edit = !newChatList[index].edit;
    if (content) {
      newChatList[index].contentOld = content;
    } else {
      newChatList[index].content = newChatList[index].contentOld;
    }
    setChatList(newChatList);
  };

  // 修改发送
  const onEditSend = (content: string, index: number) => {
    const newChatList = [...chatList];
    // 改变编辑状态
    newChatList[index].edit = false;
    // 删掉最后一对聊天记录
    if (newChatList[newChatList.length - 1].type === 'answer') {
      newChatList.pop();
    }
    setChatList(newChatList);
    // 发送
    getStreamData('edit', content);
    setLoading(true);
  };

  return (
    <div className="aiPreConsultingRoomWrap">
      <div className="mainCom">
        <div className="topCom" ref={chatListRef} onScroll={handleScroll}>
          <div className="welcomeTitle">
            <img src={titleLeft} alt="" />
            你已进入预问诊
            <img src={titleRight} alt="" />
          </div>
          {/* 聊天列表 */}
          <div className="chat-list">
            {chatList?.length === 0 && (
              <>
                <AiHeader
                  title="中医预问诊信息收集表"
                  content={
                    <div>
                      <div>为协助医师更全面、准确地了解您的健康状况，提高诊疗效率，请您在就诊前仔细</div>
                      <div>填写以下内容。您的所有信息都将被严格保密。</div>
                    </div>
                  }
                  subContent="例：您最主要的不舒服是什么？"
                />
                <SampleDataCardList txtName="预问诊" llmType="pre_ask" onCardClick={onCardClick} />
              </>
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
                            {item.type === 'question' && item.edit && (
                              <div className="input-body">
                                <Input.TextArea
                                  placeholder="请输入内容"
                                  autoSize={{ minRows: 4, maxRows: 4 }}
                                  value={item.content}
                                  onChange={e => {
                                    const newChatList = [...chatList];
                                    newChatList[index].content = e.target.value;
                                    setChatList(newChatList);
                                  }}
                                />
                                <div className="input-btns">
                                  <Button onClick={() => onToggleEdit(index)}>
                                    取消
                                  </Button>
                                  <Button type="primary" loading={loading} onClick={() => onEditSend(item.content, index)}>
                                    发送
                                  </Button>
                                </div>
                              </div>
                            )}

                            {!item.edit && (
                              <div className="markdown-body">
                                {item.type === 'question' && index === chatList.length - 2 && (
                                  <span className="edit-btn" onClick={() => onToggleEdit(index, item.content)}>
                                    修改
                                  </span>
                                )}
                                <ReactMarkdown
                                  // 解析表格
                                  remarkPlugins={[remarkGfm]}
                                  // 解析代码块
                                  rehypePlugins={[rehypeRaw]}
                                  // 自定义组件解析（主要用于表单解析获取表单值）
                                  components={{
                                    tabgroup: (props: any) => {
                                      // 如果没有 children，直接返回 null
                                      if (!props.children) {
                                        return null;
                                      }
                                      return <div className="tab-group">{props.children}</div>;
                                    },
                                    tabbutton: (props: any) => {
                                      return (
                                        <button
                                          type="button"
                                          disabled={index + 1 < chatList.length}
                                          onClick={() => handleTabChange(props.children)}
                                          className={`tab-button ${activeList.includes(props.children) ? 'active' : ''} ${index + 1 < chatList.length ? 'disabled' : ''}`}
                                          onMouseEnter={e => {
                                            e.currentTarget.style.background = '#f5f5f5';
                                          }}
                                          onMouseLeave={e => {
                                            e.currentTarget.style.background = '#fff';
                                          }}
                                        >
                                          {props.children}
                                        </button>
                                      );
                                    },
                                  }}
                                >
                                  {item.content}
                                </ReactMarkdown>
                              </div>
                            )}
                          </div>
                        </>
                      }
                      footer={
                        process > 0 &&
                        item.type === 'answer' &&
                        index === chatList.length - 1 &&
                        !item.loading && (
                          <div className="thinking-progress">
                            问询进度：
                            <Progress type="circle" percent={process} size={20} /> {process}%
                          </div>
                        )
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
              <img src={themeImg.quit} alt="" />
              预问诊
            </div>
            <Button
              type="link"
              onClick={() => {
                onCallback(false);
                // 重置状态
                setChatList([]);
                // setFileList([]);
                setValue('');
                setLoading(false);
                // setProcess(0);
                setAbortController(null);
                setChatId('');
                setActiveList([]);
              }}
            >
              退出
            </Button>
          </div>

          {/* 输入框 */}
          {chatList.some((item: any) => item.content?.includes('attr-aiPreConsult="verify"')) ? (
            <div style={{ height: 20 }} />
          ) : (
            <div className="send-input">
              <div className="btn-wrap">
                <Space>
                  <UserSelectButton
                    ref={userSelectRef}
                    disabled={chatList?.length > 0}
                    currentUser={currentUser}
                    loading={myselfDataLoading}
                    getSelfData={getSelfData}
                    onChange={setCurrentUser}
                  />
                  {/* <Button
                    className={`model-btn  ${thinking ? 'active' : ''}`}
                    type={thinking ? 'primary' : 'default'}
                    shape="round"
                    size="small"
                    onClick={() => {
                      setThinking(!thinking);
                    }}
                  >
                    <img
                      src={themeImg.thinkingOpen}
                      style={{ width: 16, height: 16 }}
                      alt=""
                    />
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
                    <Button
                      className="model-btn active"
                      type="primary"
                      shape="round"
                      size="small"
                    >
                      {modelList.find((item: any) => item.model === model)?.name}
                      <CaretDownOutlined />
                    </Button>
                  </Dropdown> */}
                </Space>
              </div>
              <Sender
                maxLength={1000}
                // className={fileList.length > 0 ? 'has-file' : ''}
                style={{ backgroundColor: '#fff' }}
                // className={fileList.length > 0 ? 'has-file' : ''}
                loading={loading || myselfDataLoading}
                value={value}
                placeholder="海量健康养生知识，对话获取您的专属建议"
                // header={
                //   <UploadFiles
                //     value={fileList}
                //     onCallback={setFileList}
                //   />
                // }
                // prefix={
                //   <UploadButtons
                //     value={fileList}
                //     onCallback={setFileList}
                //   />
                // }
                actions={(oriNode, { components }) => {
                  const { SendButton } = components;
                  // 自定义发送按钮行为：有文字或有文件时都可以发送
                  const canSend = value.trim().length > 0;
                  if (loading) {
                    return (
                      <div className={`self-loading-btn ${model}`} onClick={abortRequest}>
                        <SendButton
                          loading={{
                            icon: <LoadingStopIcon color={model === 'suShan' ? '#54b58e' : '#016ff9'} />,
                          }}
                        />
                      </div>
                    );
                  }
                  return (
                    <div
                      className={`self-send-btn ${model}`}
                      onClick={() => {
                        if (canSend && !loading && !myselfDataLoading) {
                          handleSend();
                        }
                      }}
                    >
                      <SendButton disabled={!canSend || loading || myselfDataLoading} />
                    </div>
                  );
                }}
                onChange={(v: any) => {
                  // 如果输入内容不包含当前选中的内容
                  setActiveList(activeList.filter(item => v.includes(item)));
                  setValue(v);
                }}
                onKeyDown={(e: any) => {
                  // 监听Enter键，支持只有文件时也能发送
                  if (e.key === 'Enter' && !e.shiftKey) {
                    const canSend = value.trim().length > 0;
                    if (canSend && !loading && !myselfDataLoading) {
                      e.preventDefault(); // 阻止默认行为
                      handleSend();
                    } else if (!canSend) {
                      e.preventDefault(); // 阻止默认的换行行为
                    }
                  }
                }}
                onCancel={() => {
                  abortRequest();
                }}
                autoSize={{ minRows: 4, maxRows: 4 }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
