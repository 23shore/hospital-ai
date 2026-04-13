import React, { useEffect, useState, useRef } from "react";
import { Descriptions, Modal, Spin } from "antd";
import BtnGroup from "../components/BtnGroup/Index";
import { useSearchParams, history } from "umi";
import dayjs from "dayjs";
import { queryPadPersonDetail } from "@/services/followup";
import QuestionIcon from "@/assets/image/followup/question_icon.png";
import QuestionCompleteIcon from "@/assets/image/followup/question_complete_icon.png";
import { getFollowInstByInstId } from "@/services/followup";
import SliderComponent from "../components/Slider";
import "./index.less";
import Text from "../components/Text";
import MultiSelect from "../components/MultiSelect";
import SingleSelect from "../components/SingleSelect";
import vConsoleManager from "@/utils/vconsole";
import { getNextRouteByTaskType } from "@/constants/routes";
import RateComponent from "../components/Rate";
import CustomeDatePicker from "../components/CustomeDatePicker";

const Home = () => {
  const [searchParams] = useSearchParams();
  const personId = searchParams.get('personId') || '';
  const planId = searchParams.get('planId') || '';
  const startDate = searchParams.get('startDate') || '';
  const [loading, setLoading] = useState(true);

  // 存储任务列表和患者详情
  const [taskList, setTaskList] = useState<any[]>([]);
  const [personDetail, setPersonDetail] = useState<any[]>([
    {
      key: 'personName',
      label: '姓名',
      children: '--',
    },
    {
      key: 'sex',
      label: '性别',
      children: '--',
    },
    {
      key: 'age',
      label: '年龄',
      children: '--岁',
    },
    {
      key: 'phomobilene',
      label: '联系方式',
      children: '--',
    },
    {
      key: 'date',
      label: '随访日期',
      children: '--',
    },
  ]);

  const [showDetail, setShowDetail] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [questionDetail, setQuestionDetail] = useState<any>(null);
  const [hideQuestions, setHideQuestions] = useState<any[]>([]);
  const appearedRelQuestionIdsRef = useRef<Set<string>>(new Set());

  const handleCancel = () => {
    history.back();
  };

  // 查询患者详情
  const getPersonDetail = async () => {
    try {
      setLoading(true);
      const response = await queryPadPersonDetail({
        personId,
        startDate,
      });

      if (response.resultCode === '0') {
        console.log('患者详情查询成功:', response.resultObject);
        const data = response.resultObject;
        setPersonDetail([
          {
            key: 'personName',
            label: '姓名',
            children: data.personName || '--',
          },
          {
            key: 'sex',
            label: '性别',
            children: `${data.sex === '1' ? '男' : '女'}`,
          },
          {
            key: 'age',
            label: '年龄',
            children: `${data.age || '--'}岁`,
          },
          {
            key: 'phomobilene',
            label: '联系方式',
            children: data.mobile || '--',
          },
          {
            key: 'date',
            label: '随访日期',
            children: startDate || '--',
          },
        ]);
        const tasks = data.taskList || [];
        setTaskList(tasks);
        setLoading(false);

        // 将taskList存储到sessionStorage，供后续页面使用
        sessionStorage.setItem('followup_taskList', JSON.stringify(tasks));
        sessionStorage.setItem('followup_person', JSON.stringify(data));
      } else {
        console.error('患者详情查询失败:', response.resultMsg);
      }
    } catch (error) {
      console.error('患者详情查询异常:', error);
    }
  };

  const handleNextStep = () => {
    // if(!taskList.filter(item => item.taskType === '1').every(item => item.taskStatus === '1')) return
    // // 查找舌象任务的instId (taskType=5)
    // const tongueTask = taskList.find((task) => task.taskType === "5");
    // const tongueInstId = tongueTask?.instId || "";

    // // 跳转舌象
    // history.replace(
    //   `/followup/tongue?personId=${personId}&planId=${planId}&startDate=${startDate || dayjs().format("YYYY-MM-DD")}&instId=${tongueInstId}`
    // );
    const disabledKey = taskList.filter(item => item.taskType === '1').every(item => item.taskStatus === '1') ? '' : 'nextStep';
    if (disabledKey.includes('nextStep')) {
      return;
    }
    const nextRoute = getNextRouteByTaskType('forward');
    if (nextRoute) history.replace(nextRoute);
  };

  const handleQuestionClick = (data: any, e: React.MouseEvent) => {
    // 阻止事件冒泡
    e.stopPropagation();
    // 跳转问卷
    if (!data.instId) {
      console.log('问卷instId不存在');
      return;
    }
    history.push(`/followup/question/answer02?personId=${personId}&instId=${data.instId}&title=${data.taskName}`);
  };

  // 查看问卷详情
  const handleViewDetail = async (item: any) => {
    if (!item.instId) return;
    setShowDetail(true);
    setDetailLoading(true);
    // 重置已出现的问题集合
    appearedRelQuestionIdsRef.current.clear();
    
    try {
      const res = await getFollowInstByInstId({ id: item.instId });
      const tempQuestionList = (res.resultObject?.questions || []).map((item: any) => {
        return {
          title: item.name,
          type: item.type,
          questionId: item.id, // 添加questionId
          options: (item.optionList || []).map(({ name, id }: any) => {
            return {
              label: name,
              value: id,
            };
          }),
        };
      });
      setQuestionDetail({
        title: res.resultObject?.taskName,
        questions: tempQuestionList,
        answers: res.resultObject?.answers,
      });
      setHideQuestions(res.resultObject?.hideQuestions || []);
    } catch (e) {
      setQuestionDetail(null);
    }
    setDetailLoading(false);
  };

  const handleCloseDetail = () => {
    setShowDetail(false);
    setQuestionDetail(null);
  };

  useEffect(() => {
    // 初始化VConsole
    const vConsoleInstance = vConsoleManager.init();
    getPersonDetail();
    // 清理函数
    return () => {
      if (vConsoleInstance) {
        vConsoleManager.destroy();
      }
    };
  }, []);

  // 计算是否应该启用滚动
  const shouldScroll = taskList.filter(item => item.taskType === '1').length > 3;

  return (
    <div className="home-container">
      <Spin spinning={loading} style={{ height: '100%' }}>
        <div className="home-main">
          <div className="home-info">
            <Descriptions items={personDetail} />
          </div>

          <div className="home-question-wrap">
            {/* <div className="home-question-header">
              <div className="home-question-title">
                {taskList
                  .filter((item) => item.taskType === "1")
                  .map((item) => item.taskName)
                  .join("、")}
              </div>
            </div> */}

            <div className={`home-question-list ${shouldScroll ? 'scrollable' : ''}`}>
              {taskList
                .filter(item => item.taskType === '1')
                .map(item => (
                  <div className="home-question-item" key={item.instId}>
                    <div className="home-question-item-title">{item.taskName}</div>

                    {item.taskStatus === '1' ? (
                      <img src={QuestionCompleteIcon} className="home-question-item-icon" alt="问卷图标" />
                    ) : (
                      <img src={QuestionIcon} className="home-question-item-icon" alt="问卷图标" />
                    )}

                    <div className="home-question-item-footer">
                      {item.taskStatus === '1' && (
                        <div className="home-question-btn" onClick={() => handleViewDetail(item)}>
                          查看问诊
                        </div>
                      )}
                      <div className="home-question-btn home-question-btn-primary" onClick={e => handleQuestionClick(item, e)}>
                        {item.taskStatus === '1' ? '重新填写' : '填写问卷'}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </Spin>

      <div className="home-footer">
        <BtnGroup
          onCancel={handleCancel}
          onNextStep={handleNextStep}
          disabledKey={taskList.filter(item => item.taskType === '1').every(item => item.taskStatus === '1') ? '' : 'nextStep'}
        />
      </div>

      <Modal
        title={questionDetail?.title || ''}
        open={showDetail}
        onCancel={handleCloseDetail}
        footer={null}
        width="96%"
        centered
        wrapClassName="home-modal"
      >
        <Spin spinning={detailLoading}>
          <div style={{ height: '73vh', overflowY: 'auto' }}>
            {questionDetail && questionDetail.questions && questionDetail.questions.length > 0 ? (
              <div className="home-question-wrap">
                {questionDetail.questions.map((item, index) => {
                  const currentAnswer = (questionDetail.answers || []).find(a => a.id === item.questionId);
                  const tempOptionStr = (currentAnswer?.optionList || [])
                    .filter(opt => currentAnswer.answerInfo.indexOf(opt.id) !== -1)
                    .map(opt => opt.relQuestionIds)
                    .flat()
                    .filter(opt => opt)
                    .join(',');

                  // 1. 根据id去重 2. 过滤掉之前已经出现过的relQuestions
                  const relQuestions = (hideQuestions || [])
                    .filter((q) => tempOptionStr.includes(q.id))
                    .filter((q) => !appearedRelQuestionIdsRef.current.has(q.id)) // 过滤掉已经出现过的
                    .map((item: any) => {
                      return {
                        title: item.name,
                        type: item.type,
                        questionId: item.id, // 添加questionId
                        options: (item.optionList || []).map(({ name, id }: any) => {
                          return {
                            label: name,
                            value: id,
                          };
                        }),
                      };
                    })
                    .filter((item, index, self) => 
                      // 根据questionId去重
                      index === self.findIndex(t => t.questionId === item.questionId)
                    );
                  
                  // 将当前relQuestions的id添加到已出现集合中
                  relQuestions.forEach(rel => {
                    appearedRelQuestionIdsRef.current.add(rel.questionId);
                  });
                  let mainNode = null;
                  if (item.type === '1004') {
                    mainNode = (
                      <SingleSelect
                        key={item.title}
                        title={item.title}
                        options={item.options}
                        value={currentAnswer?.answerInfo as string}
                      />
                    );
                  }
                  if (item.type === '1005') {
                    mainNode = (
                      <MultiSelect
                        key={item.title}
                        title={item.title}
                        options={item.options}
                        value={currentAnswer?.answerInfo as string[]}
                      />
                    );
                  }
                  if (item.type === '1000') {
                    mainNode = <Text key={item.title} title={item.title} value={currentAnswer?.answerInfo as string} readOnly />;
                  }

                  if (item.type === '1010') {
                    mainNode = (
                      <SliderComponent key={item.title} title={item.title} value={currentAnswer?.answerInfo as string} readOnly />
                    );
                  }

                  if (item.type === '1007') {
                    mainNode = (
                      <RateComponent key={item.title} title={item.title} readOnly value={currentAnswer?.answerInfo as string[]} />
                    );
                  }

                  if (item.type === '1006' || item.type === '1011') {
                    mainNode = (
                      <CustomeDatePicker
                        key={item.title}
                        title={item.title}
                        showTime={item.type === '1006'}
                        value={currentAnswer?.answerInfo as string[]}
                        readOnly
                      />
                    );
                  }

                  let relNode: any = null;
                  relNode = relQuestions.map(rel => {
                    const relAnswer = (questionDetail.answers || []).find(a => a.id === rel.questionId);
                    if (rel.type === '1004') {
                      return (
                        <SingleSelect
                          key={rel.title}
                          title={rel.title}
                          options={rel.options}
                          value={relAnswer?.answerInfo as string}
                        />
                      );
                    }
                    if (rel.type === '1005') {
                      return (
                        <MultiSelect
                          key={rel.title}
                          title={rel.title}
                          options={rel.options}
                          value={relAnswer?.answerInfo as string[]}
                        />
                      );
                    }
                    if (rel.type === '1000') {
                      return <Text key={rel.title} title={rel.title} value={relAnswer?.answerInfo as string} readOnly />;
                    }
                    if (item.type === '1010') {
                      return (
                        <SliderComponent key={rel.title} title={rel.title} value={relAnswer?.answerInfo as string} readOnly />
                      );
                    }

                    if (item.type === '1007') {
                      return <RateComponent key={item.title} title={item.title} value={currentAnswer?.answerInfo as string[]} />;
                    }

                    if (item.type === '1006' || item.type === '1011') {
                      return (
                        <CustomeDatePicker key={item.title} title={item.title} value={currentAnswer?.answerInfo as string[]} />
                      );
                    }
                  });

                  return (
                    <div>
                      {mainNode}
                      {relNode}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#888' }}>暂无详情</div>
            )}
          </div>
        </Spin>
      </Modal>
    </div>
  );
};

export default Home;
