// 体质自测
import { getThemeImg } from '@/pages/aiChat/theme';
import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import React, { Button, message, Modal, Radio, Spin, Skeleton } from 'antd';
import UserAvatar from '@/components/UserAvatar';
import { Bubble } from '@ant-design/x';
// 闻诊
import SoundRecord, { SoundRecordRef } from './components/SoundRecord';
// 体质自测分析结果
import Result from './components/Result';
import LookModal from './components/LookModal';
import {
  getQuestion,
  healthCheck,
  submitQuestion,
  bodyCheckDetail,
  generateAdjustmentPlan,
  tongueFacialSample,
} from '@/services/selfTest';
import { debounce } from '@/utils/common';
import { getAuthority } from '@/utils/authority';
import AiHeaderText from '../AiHeaderText';
import { useModel } from '@/hooks';
// import Thinking from '../Thinking';
// 素材
import titleLeft from '@/assets/image/AIChat/titleLeft.png';
import titleRight from '@/assets/image/AIChat/titleRight.png';
import userAvatar from '@/assets/image/AIChat/userAvatar.png';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import 'github-markdown-css/github-markdown-light.css';
import './index.less';

// 定义组件暴露给父组件的方法接口
export interface AiSelfTestRef {
  resetAllStates: (reportId: string) => void;
}

interface AiSelfTestProps {
  // 历史对话id
  historyChatId: string;
  historyChartList: any[];
  onLoadHistoryList: () => void;
  // 选择回调
  onCallback: (bool: boolean) => void;
}

const AiSelfTest = forwardRef<AiSelfTestRef, AiSelfTestProps>((props, ref) => {
  const { historyChatId = '', historyChartList = [], onLoadHistoryList, onCallback } = props;

  const [model] = useModel();

  const themeImg = getThemeImg();

  const { personId } = getAuthority();
  const [reportId, setReportId] = useState<string>('');
  const [pageLoading, setPageLoading] = useState<boolean>(false);

  // 望诊
  const [lookFinish, setLookFinish] = useState<boolean>(false);
  // 问诊
  const [questionFinish, setQuestionFinish] = useState<boolean>(false);
  const [hasBeginQuestion, setHasBeginQuestion] = useState<boolean>(false); // 开始问诊后，无法进行望诊和闻诊
  const [isAnswering, setIsAnswering] = useState<boolean>(false);

  // 聊天列表ref
  const chatListRef = useRef<HTMLDivElement>(null);

  // 新增：用于存储 AbortController 实例的状态
  const [abortController, setAbortController] = useState<any>(null);

  // 新增状态：记录用户是否手动滚动
  const [isUserScrolled, setIsUserScrolled] = useState<boolean>(false);

  // const [chatId, setChatId] = useState<string>(
  //   crypto.randomUUID() || 'e7fe0e5f49e44f35a2cdbab5c363acb4',
  // );

  const [, setChatId] = useState<string>('');

  // 对话列表
  const [chatList, setChatList] = useState<any>([]);

  // 深度思考
  // const [thinking, setThinking] = useState<boolean>(false);

  // 望诊
  const [lookVisible, setLookVisible] = useState<boolean>(false);
  const [lookImages, setLookImages] = useState<any>([]);
  // 问诊
  const [questionLoading, setQuestionLoading] = useState<boolean>(false);
  const [questionList, setQuestionList] = useState<any>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(1);
  const [currentItem, setCurrentItem] = useState<any>({});
  const [questionSubmitLoading, setQuestionSubmitLoading] = useState<boolean>(false);

  // const hasQuestions = () => {
  //   return !questionLoading && questionList?.length > 0;
  // };

  const allAnswer = () => {
    return questionList?.every((item: any) => item.value);
  };

  // 上一题
  const prevQuestion = () => {
    if (questionLoading || currentIndex === 1) return;

    setCurrentIndex(currentIndex - 1);
    setCurrentItem(questionList[currentIndex - 2]);
  };

  // 下一题
  const nextQuestion = () => {
    if (questionLoading) return;

    const currentQuestion = questionList[currentIndex - 1];
    if (!currentQuestion.value) {
      message.warning('当前题目未完成');
      return;
    }

    if (currentIndex === questionList.length) return;
    setCurrentIndex(currentIndex + 1);
    setCurrentItem(questionList[currentIndex]);
  };

  // 选项改变
  const handleQuestionChange = (e: any) => {
    if (questionSubmitLoading) return;
    const newQuestion = {
      ...currentItem,
      value: e.target.value,
    };
    setCurrentItem(newQuestion);
    setQuestionList(
      questionList.map((item: any) => {
        if (item.questionId === currentItem.questionId) {
          return newQuestion;
        }
        return item;
      })
    );
  };

  // 提交表单
  const onSubmit = debounce(async () => {
    if (questionSubmitLoading || questionLoading) {
      return;
    }

    const index = questionList?.findIndex((item: any) => !item.value);
    if (index > -1) {
      message.warning(`第${index + 1}题未完成`);
      return;
    }

    const params: any = {
      personId,
      reportId,
    };

    params.userAnswers = questionList.map((item: any) => {
      return {
        questionId: item.questionId,
        optionId: item.value,
      };
    });

    setQuestionSubmitLoading(true);

    try {
      const res: any = await submitQuestion(params);
      const { resultCode } = res;
      if (resultCode === '0') {
        message.success('提交成功');
        setQuestionFinish(true);
        setIsAnswering(false);
      } else {
        // message.error(resultMsg || '提交失败');
        setQuestionSubmitLoading(false);
        setQuestionList([]);
        setCurrentIndex(1);
        setCurrentItem({});
        setQuestionFinish(false);
        setIsAnswering(false);
        getQuestionList();
      }
    } catch (error) {
      message.error('网络错误，请重试');
    } finally {
      setQuestionSubmitLoading(false);
    }
  });

  const getReportId = async (personId: string) => {
    setPageLoading(true);
    const res: any = await healthCheck({ personId });
    const { resultCode, resultObject } = res;
    if (resultCode === '0') {
      setReportId(resultObject);
    }
    setPageLoading(false);
  };

  useEffect(() => {
    getReportId(personId);
  }, []);

  useEffect(() => {
    if (!isUserScrolled) {
      scrollToBottom();
    }
  }, [chatList]);

  useEffect(() => {
    setChatId(historyChatId);
  }, [historyChatId]);

  useEffect(() => {
    if (historyChartList?.length === 0) {
      setChatId('');
    }
    setChatList(historyChartList);
  }, [historyChartList]);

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

  const beginQuestion = async () => {
    Modal.confirm({
      title: '是否开始采集？',
      content: '开始采集后，已提交的望诊、闻诊数据将无法重新采集。',
      className: `custom-modal ${model}`,
      okText: '确定',
      okType: 'primary',
      onOk: getQuestionList,
    });
  };

  const getQuestionList = async () => {
    if (!reportId) return;
    setQuestionLoading(true);

    try {
      const res: any = await getQuestion({ reportId });
      const { resultCode, resultObject, resultMsg } = res;

      if (resultCode === '0') {
        if (Array.isArray(resultObject) && resultObject.length > 0) {
          const questions = resultObject.map((item: any) => ({
            ...item,
            options: item.options.map((option: any) => ({
              ...option,
              label: option.optionName,
              value: option.optionId,
            })),
          }));
          setQuestionList(questions);
          setCurrentItem(questions[0]);
          setIsAnswering(true);
          setHasBeginQuestion(true);
        } else {
          setQuestionList([]);
          setCurrentItem({});
          message.warning('暂无问诊题目');
        }
      } else {
        message.error(resultMsg || '获取题目失败');
        setQuestionList([]);
        setCurrentItem({});
      }
    } catch (error) {
      console.error('获取题目列表失败:', error);
      message.error('网络错误，请重试');
      setQuestionList([]);
      setCurrentItem({});
    } finally {
      setQuestionLoading(false);
    }
  };

  const onLookSuccessCallBack = (images: string[]) => {
    setLookFinish(true);
    setLookImages(images);
  };
  // SoundRecord 组件的 ref
  const soundRecordRef = useRef<SoundRecordRef>(null);
  // 录音是否可以采集
  const [isCanStart, setIsCanStart] = useState<boolean>(false);
  // 是否生成录音文件
  const [isGenerateAudio, setIsGenerateAudio] = useState<boolean>(false);
  // 是否已上传录音文件
  const [uploadLoading, setUploadLoading] = useState<boolean>(false);
  const [isUploaded, setIsUploaded] = useState<boolean>(false);
  // 体质报告详情
  const [checkDetail, setCheckDetail] = useState<any>(null);

  // 获取自测详情
  const getBodyCheckDetail = async () => {
    setIsUserScrolled(false);
    const list = [
      ...chatList,
      {
        type: 'answer',
        loading: true,
        content: '',
      },
    ];

    setChatList(list);
    const index = list.length - 1;
    const res: any = await bodyCheckDetail({ reportId });
    const { resultCode, resultObject, resultMsg } = res;
    if (resultCode === '0') {
      list[index].loading = false;
      list[index].content = 'report';
      setChatList([...list]);
      setCheckDetail(resultObject);
      onLoadHistoryList();
      setTimeout(() => {
        if (chatListRef.current) {
          chatListRef.current.scrollTop = 0;
        }
      }, 200);
    } else {
      message.error(resultMsg || '获取报告详情失败');
    }
  };

  // 首次流式输出
  const chatRegimenStream = async (list: any[], index: number) => {
    // 创建一个新的 AbortController 实例
    const controller = new AbortController();
    setAbortController(controller);

    try {
      const result = await fetch('/app/digital-human/recommendPlans', {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportId),
        signal: controller.signal, // 添加 signal 参数以支持请求终止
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

      const shouldContinue = true;
      while (shouldContinue) {
        const { done, value } = await reader.read();
        if (done) {
          list[index].done = true;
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
                list[index].loading = false;
                list[index].content += content;
                setChatList([...list]);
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
        list[index].loading = false;
        setChatList([...list]);
      } else {
        list[index].loading = false;
        list[index].content += '服务器繁忙。';
        setChatList([...list]);
        message.error('服务器繁忙');
      }
    }
  };
  // 体质调理
  const onRegimen = async () => {
    setIsUserScrolled(false);
    const list = [
      ...chatList,
      {
        type: 'answer',
        loading: true,
        content: '',
      },
    ];

    setChatList(list);

    const index = list.length - 1;

    const res: any = await generateAdjustmentPlan({
      reportId,
    });
    const { resultCode, resultObject } = res;
    if (resultCode === '0') {
      if (resultObject) {
        list[index].loading = false;
        list[index].content = resultObject;
        setChatList([...list]);
      } else {
        chatRegimenStream(list, index);
      }
    }
  };

  // 重置所有状态变量的方法
  const resetAllStates = (id: string) => {
    console.log(id, reportId, '删除');
    if (id === reportId) {
      // 终止正在进行的请求
      if (abortController) {
        abortController.abort();
      }
      setTimeout(() => {
        getReportId(personId);
        setLookFinish(false);
        setQuestionFinish(false);
        setHasBeginQuestion(false);
        setIsAnswering(false);
        setAbortController(null);
        setIsUserScrolled(false);
        setChatId('');
        setChatList([]);
        setLookVisible(false);
        setLookImages([]);
        setQuestionLoading(false);
        setQuestionList([]);
        setCurrentIndex(1);
        setCurrentItem({});
        setQuestionSubmitLoading(false);
        setIsCanStart(false);
        setIsGenerateAudio(false);
        setUploadLoading(false);
        setIsUploaded(false);
        setCheckDetail(null);

        // 重置录音组件状态
        if (soundRecordRef.current) {
          soundRecordRef.current.onReset();
        }
      }, 1000);
    }
  };

  // 使用 useImperativeHandle 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    resetAllStates,
  }));

  // 点击样例数据-望诊
  const onSampleDataForLook = () => {
    if (lookFinish) {
      return;
    }
    tongueFacialSample({ personId, reportId }).then((res: any) => {
      const { resultCode, resultObject, resultMsg } = res;
      if (resultCode === '0') {
        const _lookImages: any[] = [];
        resultObject.forEach((item: any) => {
          if (item.sampleType === 'up') {
            _lookImages[0] = item;
          }
          if (item.sampleType === 'down') {
            _lookImages[1] = item;
          }
          if (item.sampleType === 'face') {
            _lookImages[2] = item;
          }
        });
        setLookImages(_lookImages);
        setLookFinish(true);
      } else {
        message.error(resultMsg || '获取样例数据失败');
      }
    });
  };

  // 点击样例数据-问诊
  const onSampleDataForSound = () => {
    if (isUploaded || uploadLoading) {
      return;
    }
    soundRecordRef.current?.onSampleData();
  };

  return (
    <div className="aiSelfTestWrap">
      <div className="mainCom">
        <Skeleton loading={pageLoading}>
          <div className="topCom" ref={chatListRef} onScroll={handleScroll}>
            <div className="welcomeTitle">
              <img src={titleLeft} alt="" />
              你已进入体质自测
              <img src={titleRight} alt="" />
            </div>
            {/* 聊天列表 */}
            <div className="chat-list">
              {chatList?.length === 0 && (
                <AiHeaderText title="传统“望闻问”智能升级" content="融合中医理论精髓与现代AI技术，打造全方位体质辨识体验" />
              )}
              {!checkDetail && (
                <div className="self-test-card-wrap">
                  <div className={`self-test-card ${model}`}>
                    <div className="flex-con">
                      <div className="card-title">
                        <img src={themeImg.iconLook} alt="" />
                        <span>望诊</span>
                      </div>
                      <div className={`text-blue ${lookFinish ? 'gray' : ''}`} onClick={onSampleDataForLook}>
                        样例数据
                      </div>
                    </div>
                    <div className="card-sub-title">上传面象、舌象进行AI分析</div>
                    <div className="card-content">
                      <div className="card-content-item">
                        <img src={themeImg.iconRight} alt="" />
                        <span>舌面图像分析（舌质/舌苔/舌形）</span>
                      </div>
                      <div className="card-content-item">
                        <img src={themeImg.iconRight} alt="" />
                        <span>舌下终脉观察与分析</span>
                      </div>
                      <div className="card-content-item">
                        <img src={themeImg.iconRight} alt="" />
                        <span>面色与神态特征识别</span>
                      </div>
                      {lookFinish ? (
                        lookImages.map((image: any, index: number) => (
                          <div className={`card-content-look ${model}`} key={index}>
                            <img src={image?.filePathInServer} alt="" />
                            <span>{image.fileName}</span>
                          </div>
                        ))
                      ) : (
                        <div className="card-content-img">
                          <img src={themeImg.imageTongue} alt="" />
                        </div>
                      )}
                    </div>
                    {hasBeginQuestion ? (
                      <Button disabled className="card-button">
                        已采集
                      </Button>
                    ) : (
                      <Button className={`card-button ${lookFinish ? 'finish' : ''}`} onClick={() => setLookVisible(true)}>
                        {lookFinish ? '重新采集' : '开始采集'}
                      </Button>
                    )}
                  </div>
                  <div className={`self-test-card ${model}`}>
                    <div className="flex-con">
                      <div className="card-title">
                        <img src={themeImg.iconSmell} alt="" />
                        <span>闻诊</span>
                      </div>
                      <div className={`text-blue ${isUploaded || uploadLoading ? 'gray' : ''}`} onClick={onSampleDataForSound}>
                        样例数据
                      </div>
                    </div>
                    <div className="card-sub-title">六字诀呼吸音频分析</div>
                    <div className="card-content">
                      <SoundRecord
                        personId={personId}
                        reportId={reportId}
                        ref={soundRecordRef}
                        isCanStart={isCanStart}
                        onGenerateAudio={() => setIsGenerateAudio(true)}
                        onUploaded={() => {
                          setIsCanStart(false);
                          setIsUploaded(true);
                          setUploadLoading(false);
                        }}
                      />
                    </div>
                    {hasBeginQuestion && (
                      <Button disabled className="card-button">
                        {isUploaded ? '已采集' : '已结束'}
                      </Button>
                    )}
                    {/* 是否可以采集？ 存在录音文件？ 是否已上传？ */}
                    {!hasBeginQuestion && !isCanStart && !isUploaded && !isGenerateAudio && (
                      <Button className="card-button" onClick={() => setIsCanStart(true)}>
                        开始采集
                      </Button>
                    )}

                    {!hasBeginQuestion && isCanStart && !isUploaded && !isGenerateAudio && (
                      <Button className="card-button">采集中</Button>
                    )}

                    {!hasBeginQuestion && !isUploaded && isGenerateAudio && (
                      <Button
                        className="card-button"
                        onClick={() => {
                          soundRecordRef.current?.onSubmit();
                          setUploadLoading(true);
                          setIsCanStart(false);
                        }}
                        loading={uploadLoading}
                      >
                        上传文件
                      </Button>
                    )}

                    {!hasBeginQuestion && !isCanStart && isGenerateAudio && isUploaded && (
                      <Button
                        className="card-button finish"
                        onClick={() => {
                          setIsCanStart(true);
                          setIsUploaded(false);
                          setIsGenerateAudio(false);
                          soundRecordRef.current?.onReset();
                        }}
                      >
                        重新采集
                      </Button>
                    )}
                  </div>
                  <div className={`self-test-card ${model}`}>
                    <div className="card-title">
                      <img src={themeImg.iconAsk} alt="" />
                      <span>问诊</span>
                    </div>
                    <div className="card-sub-title">体质量表智能问答</div>
                    <div className="card-content">
                      <div className="card-content-item">
                        <img src={themeImg.iconRight} alt="" />
                        <span>中医体质辨识量表（CCMQ）</span>
                      </div>
                      <div className="card-content-item">
                        <img src={themeImg.iconRight} alt="" />
                        <span>个性化动态问答逻辑</span>
                      </div>
                      <div className="card-content-item">
                        <img src={themeImg.iconRight} alt="" />
                        <span>大模型辅助症状解析</span>
                      </div>
                      {questionFinish ? (
                        <div className="card-content-ask-finish">
                          <img src={themeImg.imageQuestionFinish} alt="" />
                          <span>提交成功</span>
                        </div>
                      ) : (
                        <div className={`card-content-ask-wrap ${model}`}>
                          {questionList?.length > 0 && (
                            <div className="card-content-ask-title">{`第${currentIndex}/${questionList?.length}题`}</div>
                          )}
                          <div className={`card-content-ask ${model}`}>
                            {questionList?.length > 0 && <span>{`${currentIndex}、${currentItem.questionName}`}</span>}
                            <Spin size="small" spinning={questionSubmitLoading}>
                              <Radio.Group
                                className="radio-group"
                                disabled={!isAnswering}
                                value={currentItem.value}
                                options={currentItem.options || []}
                                onChange={handleQuestionChange}
                              />
                            </Spin>
                          </div>
                        </div>
                      )}
                    </div>
                    {questionFinish && (
                      <Button disabled className="card-button">
                        已采集
                      </Button>
                    )}
                    {!questionFinish && !isAnswering && (
                      <Button
                        disabled={!lookFinish}
                        loading={questionLoading}
                        className={`card-button ${questionFinish ? 'finish' : ''}`}
                        onClick={beginQuestion}
                      >
                        开始采集
                      </Button>
                    )}
                    {!questionFinish && isAnswering && (
                      <div className="card-switches">
                        <Button disabled={currentIndex === 1} className="card-button" onClick={prevQuestion}>
                          上一题
                        </Button>
                        {currentIndex < questionList?.length && (
                          <Button className="card-button" onClick={nextQuestion}>
                            下一题
                          </Button>
                        )}
                        {currentIndex === questionList?.length && (
                          <Button
                            disabled={!allAnswer()}
                            loading={questionSubmitLoading}
                            className="card-button"
                            onClick={onSubmit}
                          >
                            提交
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {questionFinish && !checkDetail && (
                <Button className="card-button" onClick={getBodyCheckDetail}>
                  开始分析
                </Button>
              )}
              <div className="chat-list-content content-wrap">
                {chatList.map((item: any, index: number) => {
                  return (
                    <span key={`bubble-${index}`}>
                      {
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
                              {item.content === 'report' ? (
                                <Result
                                  checkDetail={checkDetail}
                                  onRegimen={onRegimen}
                                  hiddenButton={chatList?.length !== index + 1}
                                />
                              ) : (
                                <div className="markdown-body">
                                  <ReactMarkdown
                                    // 解析表格
                                    remarkPlugins={[remarkGfm]}
                                    // 解析代码块
                                    rehypePlugins={[rehypeRaw]}
                                  >
                                    {item.content}
                                  </ReactMarkdown>
                                </div>
                              )}
                            </>
                          }
                          style={{ marginBottom: 20 }}
                        />
                      }
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </Skeleton>
        <div className="bottomCom">
          {/* 退出提醒 */}
          <div className={`quitRoomBtn ${model}`}>
            <div className="left">
              <img src={themeImg.iconTCM} alt="" />
              体质自测
            </div>
            <Button
              type="link"
              onClick={() => {
                onCallback(false);
              }}
            >
              退出
            </Button>
          </div>
        </div>

        <LookModal
          visible={lookVisible}
          setVisible={setLookVisible}
          lookImages={lookImages}
          personId={personId}
          reportId={reportId}
          onSuccess={onLookSuccessCallBack}
        />
      </div>
    </div>
  );
});

export default AiSelfTest;
