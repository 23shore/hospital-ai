/* eslint-disable no-continue */
/* eslint-disable no-throw-literal */
/* eslint-disable no-else-return */
import { getThemeImg } from '@/pages/aiChat/theme';
import { useSearchParams } from 'umi';
import React, { useEffect, useState, useRef } from 'react';
import { Button, message } from 'antd';
import { Sender, XStream } from '@ant-design/x';
import dayjs from 'dayjs';
import AiStandardUploadCard from '../AiStandardUploadCard';
import CustomBubble from './components/CustomBubble';
import { splitFlowContent } from '@/utils/common';
import SampleDataCardList from '../SampleDataCardList';
import './index.less';

// 素材
import titleLeft from '@/assets/image/AIChat/titleLeft.png';
import titleRight from '@/assets/image/AIChat/titleRight.png';
import userAvatar from '@/assets/image/AIChat/userAvatar.png';

export default function AiConsultingRoom(props: {
  historyChatId: string;
  // 历史对话列表
  historyChartList: any[];
  // 选择回调
  onCallback: (bool: boolean) => void;
  // 刷新历史对话列表
  onLoadHistoryList: () => void;
  // 分析
  onRecordSlider: (sessionId: string, flag: boolean) => void;

  type: string;
}) {
  const { onCallback, type, historyChatId, historyChartList, onLoadHistoryList, onRecordSlider } = props;

  const [searchParams] = useSearchParams();

  const [model, setModel] = useState<string>('');

  const themeImg = getThemeImg();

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

  // 聊天列表ref
  const chatListRef = useRef<HTMLDivElement>(null);
  const [isUserScrolled, setIsUserScrolled] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);

  const [chatId, setChatId] = useState<string>('');

  // 对话列表
  const [chatList, setChatList] = useState<any>([]);

  // 输入框状态
  const [inputValue, setInputValue] = useState<string>('');

  // 流式中断控制器
  const [abortController, setAbortController] = useState<any>(null);

  // 点击样例数据
  const onCardClick = (content: any) => {
    setInputValue(content || '');
  };

  // 监听主题切换
  useEffect(() => {
    const paramsModel = searchParams.get('model') || 'lingShan';
    setModel(paramsModel);
    document.title = modelList.find(item => item.model === paramsModel)?.name || '小杏仁灵山大模型';
  }, [searchParams.get('model')]);

  useEffect(() => {
    if (loading || abortController) {
      return;
    }
    if (historyChartList?.length === 0) {
      setChatId('');
    }
    setChatList(
      historyChartList.map((item: any) => ({
        ...item,
        fileInfoVOList: item.fileInfoVOList || [],
        done: true,
      }))
    );
  }, [historyChartList]);

  useEffect(() => {
    // 如果有流式输出正在进行，禁止切换到历史列表
    if (loading || abortController) {
      message.warning('请等待当前对话结束');
      return;
    }

    if (historyChatId) {
      setChatId(historyChatId);
    }
  }, [historyChatId]);

  // 滚动到底部
  const scrollToBottom = () => {
    if (chatListRef.current) {
      chatListRef.current.scrollTo({
        top: chatListRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  // 检测用户是否手动滚动
  const handleScroll = () => {
    if (chatListRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatListRef.current;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10; // 10px容差
      setIsUserScrolled(!isAtBottom);
    }
  };

  // 监听聊天列表变化，自动滚动
  useEffect(() => {
    // 如果用户没有手动滚动，则自动滚动到底部
    if (!isUserScrolled) {
      // 延迟滚动，确保DOM更新完成
      setTimeout(() => {
        scrollToBottom();
      }, 200);
    }
  }, [chatList, isUserScrolled]);

  // 处理文件上传
  // const handleFileUploaded = (file: File) => {
  //   console.log('文件上传成功:', file);
  //   // 可以在这里处理单个文件上传后的逻辑
  // };

  // 处理文件列表变化
  const handleFileListChange = (newFileList: File[]) => {
    console.log('文件列表变化:', newFileList);
    // 重置内容缓冲区
    let currentBuffer = '';
    if (newFileList.length > 0) {
      setLoading(true);

      // 重置用户滚动状态，新对话开始时自动滚动
      setIsUserScrolled(false);

      // 添加用户消息到聊天列表
      const newChatList = [
        ...chatList,
        {
          type: 'question',
          content: '',
          fileInfoVOList: newFileList,
          msgType: 1,
        },
        {
          type: 'answer',
          loading: true,
          content: '',
        },
      ];
      setChatList(newChatList);
      const answerIndex = newChatList.length - 1;

      // 创建FormData
      const formData = new FormData();
      newFileList.forEach(file => {
        formData.append('files', file);
      });

      // 调用流式接口
      // 创建中断控制器
      const controller = new AbortController();
      setAbortController(controller);
      fetch(
        type.indexOf('#1') > -1 ? '/app/ai-medical-record/upload-medical-record' : '/app/modelReviewPre/reviewPreFileByModel',
        {
          method: 'POST',
          body: formData,
          credentials: 'include',
          signal: controller.signal,
        }
      )
        .then(async response => {
          if (!response.ok) {
            if ([401, 403, 504].includes(response.status)) {
              // 抛出特定错误，避免进入后续的catch块
              location.href = `/aiChat?showLogin=${dayjs().valueOf()}`;
              throw { isAuthError: true, status: response.status };
            }
          }

          if (!response.ok) {
            // 非200时优先尝试读取JSON错误
            let data: any = null;
            try {
              data = await response.json();
            } catch {
              console.log('上传失败');
            }
            const messageText = data?.message || '上传失败';
            throw { isApiError: true, messageText };
          }
          const contentType = response.headers.get('content-type') || '';
          // 成功但非流：直接按JSON错误处理
          if (!contentType.includes('text/event-stream')) {
            let data: any = null;
            try {
              data = await response.json();
            } catch {
              console.log('上传失败');
            }
            const messageText = data?.message || '上传失败';
            throw { isApiError: true, messageText };
          }
          // 使用XStream处理流式返回
          return XStream({
            readableStream: response.body || new ReadableStream(),
          });
        })
        .then(async stream => {
          const updateContent = (newContent: string, extra: any) => {
            setChatList((prev: any[]) => {
              const updated = [...prev];
              updated[answerIndex] = {
                ...updated[answerIndex],
                loading: false,
                content: updated[answerIndex].content + newContent,
                ...extra,
                messageId: extra?.messageId || updated[answerIndex]?.messageId,
              };
              return updated;
            });
          };
          for await (const chunk of stream) {
            if (!chunk?.data) {
              break;
            }

            try {
              const obj = JSON.parse(chunk.data);
              // 处理心跳数据
              if (Array.isArray(obj)) {
                const heartbeat = obj[0]?.data;
                if (heartbeat === ':heartbeat\n\n') {
                  continue;
                }
              }
              // const resultObject = obj; 杨帆
              const resultObject = JSON.parse(obj.resultObject);
              const choicesItem = resultObject?.choices[0];

              if (resultObject?.session_id && resultObject?.session_id !== chatId) {
                setChatId(resultObject?.session_id);
              }

              if (choicesItem?.finish_reason === 'stop') {
                // 流结束时处理剩余的缓冲内容
                if (currentBuffer) {
                  currentBuffer = '';
                }
                // 流式结束时添加done标记
                updateContent(currentBuffer, {
                  llmType: type.indexOf('#1') > -1 ? 'medical' : 'review_pre',
                  msgType: '4',
                  done: true,
                  ...resultObject,
                });
                // 刷新历史对话列表
                if (!chatId) {
                  onLoadHistoryList();
                }
                break;
              }
              const content = choicesItem?.delta?.content || '';

              // 应用分割策略
              currentBuffer += content;
              const { renderablePart, bufferPart } = splitFlowContent(currentBuffer);
              if (renderablePart) {
                const llmType = type.indexOf('#1') > -1 ? 'medical' : 'review_pre';
                updateContent(renderablePart, { ...resultObject, llmType, msgType: 4 });
                currentBuffer = bufferPart;
              }
            } catch (error) {
              console.error('解析流数据错误:', error);
            }
          }
        })
        .catch(err => {
          // 中断请求的友好处理
          if (err?.name === 'AbortError') {
            setChatList((prev: any[]) => {
              const updated = [...prev];
              if (updated[answerIndex]) {
                updated[answerIndex] = {
                  ...updated[answerIndex],
                  loading: false,
                };
              }
              return updated;
            });
            return;
          }
          // 如果是认证错误，直接返回，不执行错误处理逻辑
          if (err?.isAuthError) {
            return;
          }

          const messageText = err?.isApiError ? err.messageText : '上传失败，请重试';
          console.error('上传错误:', err);
          // message.error(messageText);

          // 更新错误状态
          setChatList((prev: any[]) => {
            const updated = [...prev];
            updated[answerIndex] = {
              ...updated[answerIndex],
              loading: false,
              content: messageText,
              action: 'reload',
            };
            return updated;
          });
        })
        .finally(() => {
          setLoading(false);
          setAbortController(null);
        });
    }
  };

  const handleReload = (type: number, messageId: string) => {
    if (type === 1 || type === 3) {
      onRecordSlider(messageId, type === 3);
      return;
    }

    console.log('重新上传');
    setChatList([]);
  };

  const handleSend = () => {
    if (!inputValue.trim()) {
      message.warning('请输入内容');
      return;
    }

    // 重置内容缓冲区
    let currentBuffer = '';

    const question = inputValue.trim();
    setInputValue('');

    setLoading(true);

    // 重置用户滚动状态，新对话开始时自动滚动
    setIsUserScrolled(false);

    // 添加用户消息到聊天列表
    const newChatList = [
      ...chatList,
      {
        type: 'question',
        content: inputValue?.trim(),
        fileInfoVOList: [],
      },
      {
        type: 'answer',
        loading: true,
        content: '',
      },
    ];
    setChatList(newChatList);
    const answerIndex = newChatList.length - 1;

    // 调用发送接口
    // 创建中断控制器
    const controller = new AbortController();
    setAbortController(controller);
    // 创建FormData
    const formData = new FormData();
    formData.append('sessionId', chatId || '');
    formData.append('content', question);
    fetch(type.indexOf('#1') > -1 ? '/app/ai-medical-record/upload-medical-record' : '/app/modelReviewPre/reviewPreFileByModel', {
      method: 'POST',
      headers: {
        // 'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        Connection: 'keep-alive',
      },
      body: formData,
      // JSON.stringify({
      //   sessionId: chatId || '',
      //   question,
      //   llmType: type.indexOf('#1') > -1 ? 'medical' : 'review_pre',
      // }),
      credentials: 'include',
      signal: controller.signal,
    })
      .then(async response => {
        const contentType = response.headers.get('content-type') || '';

        if (!response.ok) {
          if ([401, 403, 504].includes(response.status)) {
            location.href = `/aiChat?showLogin=${dayjs().valueOf()}`;
            // 抛出特定错误，避免进入后续的catch块
            throw { isAuthError: true, status: response.status };
          }
        }

        if (!response.ok) {
          // 非200时优先尝试读取JSON错误
          let data: any = null;
          try {
            data = await response.json();
          } catch {
            console.log('发送失败');
          }
          const messageText = data?.message || '发送失败';
          throw { isApiError: true, messageText };
        }

        // 检查是否为流式响应
        if (contentType.includes('text/event-stream')) {
          // 使用XStream处理流式返回
          return XStream({
            readableStream: response.body || new ReadableStream(),
          });
        } else {
          // 非流式响应，直接返回数据
          return response.json();
        }
      })
      .then(async stream => {
        if (stream && typeof stream[Symbol.asyncIterator] === 'function') {
          const updateContent = (newContent: string, extra: any) => {
            setChatList((prev: any[]) => {
              const updated = [...prev];
              updated[answerIndex] = {
                ...updated[answerIndex],
                loading: false,
                content: updated[answerIndex]?.content + newContent,
                ...extra,
                llmType: type.indexOf('#1') > -1 ? 'medical' : 'review_pre',
                msgType: 4,
                messageId: extra?.messageId || updated[answerIndex]?.messageId,
              };
              return updated;
            });
          };

          for await (const chunk of stream) {
            if (!chunk?.data) {
              break;
            }

            try {
              const obj = JSON.parse(chunk.data);
              // 处理心跳数据
              if (Array.isArray(obj)) {
                const heartbeat = obj[0]?.data;
                if (heartbeat === ':heartbeat\n\n') {
                  continue;
                }
              }

              // const resultObject = obj;
              const resultObject = JSON.parse(obj.resultObject);

              const choicesItem = resultObject?.choices[0];

              if (resultObject?.session_id && resultObject?.session_id !== chatId) {
                setChatId(resultObject?.session_id);
              }

              if (choicesItem?.finish_reason === 'stop') {
                // 流结束时处理剩余的缓冲内容
                if (currentBuffer) {
                  currentBuffer = '';
                }
                // 流式结束时添加done标记
                updateContent(currentBuffer, { ...resultObject, done: true });
                break;
              }
              const content = choicesItem?.delta?.content || '';
              // 应用分割策略
              currentBuffer += content;
              const { renderablePart, bufferPart } = splitFlowContent(currentBuffer);
              if (renderablePart) {
                const llmType = type.indexOf('#1') > -1 ? 'medical' : 'review_pre';
                updateContent(renderablePart, { ...resultObject, llmType, msgType: 4 });
                currentBuffer = bufferPart;
              }
            } catch (error) {
              console.error('解析流数据错误:', error);
            }
          }
        } else {
          // 非流式响应处理
          const responseData = stream;
          setChatList((prev: any[]) => {
            const updated = [...prev];
            updated[answerIndex] = {
              ...updated[answerIndex],
              loading: false,
              content: responseData?.content || responseData?.message || '收到回复',
              done: true,
            };
            return updated;
          });
        }
      })
      .catch(error => {
        console.error('发送错误:', error);
        if (error?.name === 'AbortError') {
          setChatList((prev: any[]) => {
            const updated = [...prev];
            if (updated[answerIndex]) {
              updated[answerIndex] = {
                ...updated[answerIndex],
                loading: false,
              };
            }
            return updated;
          });
          return;
        }
        if (error?.isAuthError) {
          return;
        }
        message.error('发送失败，请重试');

        // 更新错误状态
        setChatList((prev: any[]) => {
          const updated = [...prev];
          updated[answerIndex] = {
            ...updated[answerIndex],
            loading: false,
            content: '发送失败，请重试',
          };
          return updated;
        });
      })
      .finally(() => {
        setLoading(false);
        setInputValue(''); // 清空输入框
        setAbortController(null);
      });
  };

  return (
    <div className="ai-standard-room">
      <div className="ai-standard-room-content" ref={chatListRef} onScroll={handleScroll}>
        <div className="welcomeTitle">
          <img src={titleLeft} alt="" />
          你已进入{type.indexOf('#1') > -1 ? '病历质控' : '智能审方'}
          <img src={titleRight} alt="" />
        </div>

        <div className="chat-list">
          {chatList.length === 0 ? (
            <>
              <AiStandardUploadCard type={type} onFileListChange={handleFileListChange} />
              <SampleDataCardList
                txtName={type.indexOf('#1') > -1 ? '病历质控' : '智能审方'}
                llmType={type.indexOf('#1') > -1 ? 'zk_model' : 'sf_model'}
                onCardClick={onCardClick}
              />
            </>
          ) : (
            <>
              {chatList.map((item: any, index: number) => (
                <CustomBubble
                  handleReload={handleReload}
                  key={index}
                  item={item}
                  model={model}
                  userAvatar={userAvatar}
                  themeImg={themeImg}
                  sessionId={chatId}
                />
              ))}
            </>
          )}
        </div>
      </div>
      <div className="ai-standard-room-footer">
        {/* 退出提醒 */}
        <div className={`footer-quit-btn ${model}`}>
          <div className="left">
            <img src={type.indexOf('#1') > -1 ? themeImg.iconControl : themeImg.iconAudit} alt="" />
            {type.indexOf('#1') > -1 ? '病历质控' : '智能审方'}
          </div>
          <Button
            type="link"
            onClick={() => {
              onCallback(false);
              setChatList([]);
              setInputValue('');
              setLoading(false);
              setChatId('');
            }}
          >
            退出
          </Button>
        </div>

        {/* 输入框 */}
        {chatList.length >= 0 && (
          <div className="send-input">
            {/* <div className="btn-wrap">
              <Dropdown
                menu={{
                  items: modelList.map((item: any) => ({
                    key: item.model,
                    label: item.name,
                    onClick: () => {
                      document.title = item.name;
                      setSearchParams({ model: item.model });
                    },
                  })),
                }}
                trigger={['click']}
              >
                <Button className="model-btn active" type="primary" shape="round" size="small">
                  {modelList.find((item: any) => item.model === model)?.name}
                  <CaretDownOutlined />
                </Button>
              </Dropdown>
            </div> */}
            <Sender
              maxLength={1000}
              style={{ backgroundColor: '#fff' }}
              loading={loading}
              placeholder="海量健康养生知识，对话获取您的专属建议"
              value={inputValue}
              onChange={(v: any) => {
                setInputValue(v);
              }}
              onSubmit={() => {
                handleSend();
              }}
              onCancel={() => {
                // 停止流式接口
                if (abortController) {
                  abortController.abort();
                }
              }}
              autoSize={{ minRows: 4, maxRows: 4 }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
