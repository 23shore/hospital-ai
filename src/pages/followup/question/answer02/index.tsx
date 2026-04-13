// 整个文件禁用eslint
/* eslint-disable */
import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'umi';
import { message } from 'antd';
import BtnGroup from '../components/BtnGroup/Index';
import SingleSelect from '../components/SingleSelect';
import MultiSelect from '../components/MultiSelect';
import Text from '../components/Text';
import RateComponent from '../components/Rate';
import CustomeDatePicker from '../components/CustomeDatePicker';
import { getFollowInstByInstId, submitTaskByPad } from '@/services/followup';
import './index.less';

interface QuestionOption {
  id: string;
  name: string;
  questionId: string;
  relQuestionIds: string | null;
}

interface Question {
  id: string;
  name: string;
  answer: string | null;
  type: string;
  optionList: QuestionOption[];
  notNull: boolean | null;
}

interface TaskData {
  planId: string | null;
  instId: string;
  itemId: string;
  personId: string;
  taskStatus: string;
  completeStatus: string;
  taskName: string;
  taskType: string;
  taskParam: string;
  taskResult: string;
  questions: Question[];
  hideQuestions: Question[];
}

const AnswerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const instId = searchParams.get('instId') || '';
  const title = searchParams.get('title') || '';
  //const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // 防抖和防止重复提交
  const submitTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isSubmittingRef = useRef(false);
  
  // 去重工具函数
  const removeDuplicates = (questions: Question[]): Question[] => {
    return questions.filter((q: Question, index: number, arr: Question[]) => 
      arr.findIndex((item: Question) => item.id === q.id) === index
    );
  };
  const [taskData, setTaskData] = useState<TaskData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[] | number>>({});
  const [visibleQuestions, setVisibleQuestions] = useState<Question[]>([]);
  const [hideQuestions, setHideQuestions] = useState<Question[]>([]);

  // 获取题目数据
  const fetchTaskData = async () => {
    if (!instId) {
      message.error('缺少题目ID');
      return;
    }

    setLoading(true);
    try {
      const response = await getFollowInstByInstId({ id: instId });
      if (response.resultCode === '0') {
        const data = response.resultObject;
        setTaskData(data);
        setVisibleQuestions(data.questions || []);
        
        // 对隐藏题目进行去重处理
        const uniqueHideQuestions = removeDuplicates(data.hideQuestions || []);
        setHideQuestions(uniqueHideQuestions);

        // 初始化答案
        const initialAnswers: Record<string, string | string[] | number> = {};
        
        // 合并题目并去重
        const allQuestions = [...(data.questions || []), ...(data.hideQuestions || [])];
        const uniqueQuestions = removeDuplicates(allQuestions);
        
        uniqueQuestions.forEach((q) => {
          if (q.answer) {
            if (q.type === '1005') {
              // 多选：分割为数组
              initialAnswers[q.id] = q.answer.split(',');
            } else if (q.type === '1007') {
              // 评分：转换为数字
              initialAnswers[q.id] = parseInt(q.answer, 10);
            } else {
              // 其他类型：保持字符串
              initialAnswers[q.id] = q.answer;
            }
          }
        });
        setAnswers(initialAnswers);
      } else {
        message.error(response.resultMsg || '获取题目失败');
      }
    } catch (error) {
      console.error('获取题目失败:', error);
      message.error('获取题目失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskData();
  }, [instId]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (submitTimeoutRef.current) {
        clearTimeout(submitTimeoutRef.current);
      }
    };
  }, []);

  // 处理答案变化
  const handleAnswerChange = (questionId: string, value: string | string[] | number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));

    // 检查是否需要显示隐藏题目
    // 对于评分和日期类型，不需要检查关联题目
    if (typeof value === 'string' || Array.isArray(value)) {
      checkAndShowHideQuestions(questionId, value);
    }
  };

  // 检查并显示隐藏题目
  const checkAndShowHideQuestions = (questionId: string, value: string | string[]) => {
    if (!taskData) return;

    const currentQuestion = [...visibleQuestions, ...hideQuestions].find((q) => q.id === questionId);
    if (!currentQuestion) return;

    // 检查当前题目的选项是否有关联的隐藏题目
    const relatedQuestionIds = new Set<string>();

    currentQuestion?.optionList?.forEach((option) => {
      if (option.relQuestionIds) {
        const selectedValues = Array.isArray(value) ? value : [value];
        if (selectedValues.includes(option.id)) {
          relatedQuestionIds.add(option.relQuestionIds);
        }
      }
    });

    // 将关联的隐藏题目添加到可见题目中
    if (relatedQuestionIds.size > 0) {
      // 去重处理：只保留每个ID的第一个题目
      const uniqueHideQuestions = removeDuplicates(hideQuestions);
      
      const newHideQuestions = uniqueHideQuestions.filter((q) => !relatedQuestionIds.has(q.id));
      // const questionsToShow = uniqueHideQuestions.filter((q) => relatedQuestionIds.has(q.id));
      const questionsToShow = newHideQuestions;
      setHideQuestions(newHideQuestions);
      setVisibleQuestions((prev) => [...prev, ...questionsToShow]);
    }
  };

  // 获取当前题目及其关联题目
  const getCurrentQuestions = () => {
    if (!visibleQuestions.length) return [];
    
    const currentQuestion = visibleQuestions[currentQuestionIndex];
    const questions = [currentQuestion];
    
    // 查找与当前题目关联的题目（在当前题目之后且有关联关系的）
    const relatedQuestions = visibleQuestions.filter((q, index) => {
      if (index <= currentQuestionIndex) return false; // 跳过已显示的题目
      
      // 检查是否是当前题目的关联题目
      const currentAnswer = answers[currentQuestion.id];
      if (!currentAnswer) return false;
      
      const selectedValues = Array.isArray(currentAnswer) ? currentAnswer : [currentAnswer];
      
      // 检查当前题目的选项是否有关联到其他题目
      return currentQuestion?.optionList?.some(option => 
        option?.relQuestionIds?.indexOf(q.id) > -1 && selectedValues.includes(option.id)
      );
    });
    
    // 去重处理：确保返回的题目列表中每个ID只出现一次
    const allQuestions = [...questions, ...relatedQuestions];
    return removeDuplicates(allQuestions);
  };

  // 渲染题目组件
  const renderQuestion = (question: Question) => {
    const currentAnswer = answers[question.id];

    if (question.type === '1005') {
      // 多选
      const options = question.optionList.map((option) => ({
        label: option.name,
        value: option.id,
        relQuestionIds: option.relQuestionIds || '',
      }));

      return (
        <MultiSelect
          key={question.id}
          title={question.name}
          options={options}
          value={Array.isArray(currentAnswer) ? currentAnswer : []}
          onChange={(value) => handleAnswerChange(question.id, value)}
        />
      );
    } else if (question.type === '1004') {
      // 单选
      const options = question.optionList.map((option) => ({
        label: option.name,
        value: option.id,
        relQuestionIds: option.relQuestionIds || '',
      }));

      return (
        <SingleSelect
          key={question.id}
          title={question.name}
          options={options}
          value={typeof currentAnswer === 'string' ? currentAnswer : ''}
          onChange={(value) => handleAnswerChange(question.id, value)}
        />
      );
    } else if (question.type === '1007') {
      // 评分
      return (
        <RateComponent
          key={question.id}
          title={question.name}
          value={typeof currentAnswer === 'number' ? currentAnswer : undefined}
          onChange={(value) => handleAnswerChange(question.id, value)}
        />
      );
    } else if (question.type === '1006') {
      // 日期（需要显示时间）
      return (
        <CustomeDatePicker
          key={question.id}
          title={question.name}
          value={typeof currentAnswer === 'string' ? currentAnswer : ''}
          onChange={(value) => handleAnswerChange(question.id, value)}
          showTime={true}
        />
      );
    } else if (question.type === '1011') {
      // 日期（不需要显示时间）
      return (
        <CustomeDatePicker
          key={question.id}
          title={question.name}
          value={typeof currentAnswer === 'string' ? currentAnswer : ''}
          onChange={(value) => handleAnswerChange(question.id, value)}
          showTime={false}
        />
      );
    } else {
      // 文本输入（默认）
      return (
        <Text
          key={question.id}
          title={question.name}
          value={typeof currentAnswer === 'string' ? currentAnswer : ''}
          onChange={(value) => handleAnswerChange(question.id, value)}
        />
      );
    }
  };

  // 上一题
  const handlePrev = () => {
    // 基于原始题目数量判断是否可以返回上一题
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // 下一题
  const handleNext = () => {
    // 基于原始题目数量判断是否可以进入下一题
    const originalQuestionsCount = taskData?.questions?.length || 0;
    if (currentQuestionIndex < originalQuestionsCount - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  // 取消
  const handleCancel = () => {
    history.back();
    // navigate(-1);
  };

  // 完成提交
  const handleComplete = async () => {
    // 防止重复提交
    if (isSubmittingRef.current || submitting) {
      return;
    }

    if (!taskData) {
      message.error('题目数据不存在');
      return;
    }

    // 检查必填题目
    const requiredQuestions = visibleQuestions.filter((q) => q.notNull);
    const missingAnswers = requiredQuestions.filter((q) => !answers[q.id]);

    if (missingAnswers.length > 0) {
      message.error(`请完成必填题目: ${missingAnswers.map((q) => q.name).join(', ')}`);
      return;
    }

    if (Object.keys(answers).length === 0) {
      message.warning('请至少完成一项问卷答题！');
      return;
    }

    // 清除之前的防抖定时器
    if (submitTimeoutRef.current) {
      clearTimeout(submitTimeoutRef.current);
    }

    // 设置防抖定时器
    submitTimeoutRef.current = setTimeout(async () => {
      try {
        isSubmittingRef.current = true;
        setSubmitting(true);

        // 构建提交数据，参照参考文件的格式
        const optionList = visibleQuestions.map((q) => {
          const answer = answers[q.id];
          
          if (q.type === '1004' || q.type === '1005') {
            // 单选和多选：使用 optionIds
            const optionIds = Array.isArray(answer) ? answer : (answer ? [answer] : []);
            return {
              questionId: q.id,
              optionIds: optionIds.join(','),
            };
          } else {
            // 其他类型：使用 name
            let name = '';
            if (Array.isArray(answer)) {
              name = answer.join(',');
            } else if (typeof answer === 'number') {
              name = answer.toString();
            } else {
              name = answer || '';
            }
            return {
              questionId: q.id,
              name,
            };
          }
        }).filter(item => {
          // 过滤掉没有答案的题目
          if (item.optionIds) {
            return item.optionIds.length > 0;
          }
          if (item.name) {
            return item.name.length > 0;
          }
          return false;
        });

        const submitData = {
          instId: taskData.instId,
          optionList,
        };

        const response = await submitTaskByPad(submitData);
        if (response.resultCode === '0') {
          message.success('问卷提交成功');
          history.back();
        } else {
          message.error(response.resultMsg || '提交失败');
        }
      } catch (error) {
        console.error('问卷提交失败:', error);
        message.error('问卷提交失败，请重试');
      } finally {
        isSubmittingRef.current = false;
        setSubmitting(false);
      }
    }, 300); // 300ms防抖延迟
  };

  if (loading && !taskData) {
    return <div className="loading">加载中...</div>;
  }

  if (!taskData) {
    return <div className="error">题目数据不存在</div>;
  }

  const currentQuestions = getCurrentQuestions();
  const isFirstQuestion = currentQuestionIndex === 0;
  
  // 基于原始题目数量判断是否是最后一题，而不是基于动态变化的visibleQuestions长度
  const originalQuestionsCount = taskData?.questions?.length || 0;
  const isLastQuestion = currentQuestionIndex === originalQuestionsCount - 1;

  return (
    <div className="answer-page">
      <div className="answer-content">
        <div className="answer-title">{title}</div>
        {currentQuestions.map((question) => renderQuestion(question))}
      </div>

      <div className="answer-footer">
        <BtnGroup
          onPrev={!isFirstQuestion ? handlePrev : undefined}
          onNext={!isLastQuestion ? handleNext : undefined}
          onCancel={isFirstQuestion ? handleCancel : undefined}
          onComplete={isLastQuestion ? handleComplete : undefined}
          disabledKey={submitting ? 'prev,next,cancel,complete' : ''}
        />
      </div>
    </div>
  );
};

export default AnswerPage;
