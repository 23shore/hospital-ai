import React, { useEffect, useState, useRef } from 'react';
import { Spin, message } from 'antd';
import BtnGroup from '../components/BtnGroup/Index';

import './index.less';
import { getFollowInstByInstId, submitTaskByPad } from '@/services/followup';
import { useSearchParams, history } from 'umi';
import SingleSelect from '../components/SingleSelect';
import { Question } from '../type';
import MultiSelect from '../components/MultiSelect';
import Text from '../components/Text';
import SliderComponent from '../components/Slider';
import RateComponent from '../components/Rate';
import CustomeDatePicker from '../components/CustomeDatePicker';
// 问卷答案类型
interface QuestionAnswer {
  questionId: string;
  optionIds?: string | string[];
  name?: string;
}

const Answer = () => {
  const [searchParams] = useSearchParams();
  const instId = searchParams.get('instId') || '';
  const title = searchParams.get('title') || '';
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questionList, setQuestionList] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  // 防抖和防止重复提交
  const submitTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isSubmittingRef = useRef(false);

  const handleCancel = () => {
    history.back();
  };

  // 清理定时器
  useEffect(() => {
    return () => {
      if (submitTimeoutRef.current) {
        clearTimeout(submitTimeoutRef.current);
      }
    };
  }, []);

  const handleNext = () => {
    const currentMainIdx = mainQuestionIndexes.findIndex(
      idx => idx === questionIndex
    );
    if (currentMainIdx < mainQuestionIndexes.length - 1) {
      setQuestionIndex(mainQuestionIndexes[currentMainIdx + 1]);
    }
  };

  const handlePrev = () => {
    const currentMainIdx = mainQuestionIndexes.findIndex(
      idx => idx === questionIndex
    );
    if (currentMainIdx > 0) {
      setQuestionIndex(mainQuestionIndexes[currentMainIdx - 1]);
    }
  };

  const handleComplete = async () => {
    // 防止重复提交
    if (isSubmittingRef.current || submitting) {
      return;
    }

    if (answers.length === 0) {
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

        await submitTaskByPad({
          instId,
          optionList: answers.map(item => {
            const optionIds = Array.isArray(item.optionIds)
              ? item.optionIds.join(',')
              : item.optionIds;
            return { ...item, optionIds };
          }),
        });

        message.success('问卷提交成功');
        history.back();
      } catch (error) {
        console.error('问卷提交失败:', error);
        message.error('问卷提交失败，请重试');
      } finally {
        isSubmittingRef.current = false;
        setSubmitting(false);
      }
    }, 300); // 300ms防抖延迟
  };

  // 处理单选题答案
  const handleSingleSelectChange = (questionId: string, value: string) => {
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId);
      if (existing) {
        console.log(
          prev.map(a =>
            a.questionId === questionId ? { ...a, optionIds: value } : a
          )
        );
        return prev.map(a =>
          a.questionId === questionId ? { ...a, optionIds: value } : a
        );
      } else {
        return [
          ...prev,
          {
            questionId: questionId, // 这里应该用实际的questionId
            optionIds: value,
          },
        ];
      }
    });

    // 先移除所有动态插入的题目
    const currentQuestion = questionList.find(q => q.questionId === questionId);
    if (currentQuestion?.options) {
      currentQuestion.options.forEach(opt => {
        if (opt.relQuestionIds) {
          removeRelatedQuestions(opt.relQuestionIds);
        }
      });
    }
    // 插入新选项关联的题目
    const selectedOption = currentQuestion?.options.find(
      opt => opt.value === value
    );
    if (selectedOption?.relQuestionIds) {
      insertRelatedQuestions(questionId, selectedOption.relQuestionIds);
    }
  };

  // 处理多选题答案
  const handleMultiSelectChange = (questionId: string, values: string[]) => {
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId);
      if (existing) {
        return prev.map(a =>
          a.questionId === questionId ? { ...a, optionIds: values } : a
        );
      } else {
        return [
          ...prev,
          {
            questionId, // 这里应该用实际的questionId
            optionIds: values,
          },
        ];
      }
    });

    // 先移除所有动态插入的题目
    const currentQuestion = questionList.find(q => q.questionId === questionId);
    if (currentQuestion?.options) {
      currentQuestion.options.forEach(opt => {
        if (opt.relQuestionIds) {
          removeRelatedQuestions(opt.relQuestionIds);
        }
      });
    }
    // 插入新选项关联的题目
    const selectedOptions =
      currentQuestion?.options.filter(opt => values.includes(opt.value)) || [];
    selectedOptions.forEach(opt => {
      if (opt.relQuestionIds) {
        insertRelatedQuestions(questionId, opt.relQuestionIds);
      }
    });
  };

  // 处理文本题答案
  const handleTextChange = (questionId: string, value: string) => {
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId);
      if (existing) {
        return prev.map(a =>
          a.questionId === questionId ? { ...a, name: value } : a
        );
      } else {
        return [
          ...prev,
          {
            questionId, // 这里应该用实际的questionId
            name: value,
          },
        ];
      }
    });
  };

  const handleSliderChange = (questionId: string, value: number) => {
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId);
      if (existing) {
        return prev.map(a =>
          a.questionId === questionId ? { ...a, name: value.toString() } : a
        );
      } else {
        return [
          ...prev,
          {
            questionId,
            name: value.toString(),
          },
        ];
      }
    });
  };

  const handleRateChange = (questionId: string, value: number) => {
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId);
      if (existing) {
        return prev.map(a =>
          a.questionId === questionId ? { ...a, name: value.toString() } : a
        );
      } else {
        return [
          ...prev,
          {
            questionId,
            name: value.toString(),
          },
        ];
      }
    });
  };

  const handleDateChange = (questionId: string, value: number) => {
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId);
      if (existing) {
        return prev.map(a =>
          a.questionId === questionId ? { ...a, name: value.toString() } : a
        );
      } else {
        return [
          ...prev,
          {
            questionId,
            name: value.toString(),
          },
        ];
      }
    });
  };

  const handleGetQuestion = async () => {
    setLoading(true);

    const res = await getFollowInstByInstId({ id: instId });
    const questions = (res.resultObject?.questions || []).map((item: any) => {
      return {
        title: item.name,
        type: item.type,
        questionId: item.id, // 添加questionId
        options: (item.optionList || []).map(
          ({ name, id, relQuestionIds }: any) => {
            return {
              label: name,
              value: id,
              relQuestionIds,
            };
          }
        ),
      };
    });
    const hideQuestions = (res.resultObject?.hideQuestions || []).map(
      ({ name, id, type, optionList }: any) => {
        return {
          title: name,
          questionId: id,
          type,
          options: (optionList || []).map(
            ({ name, id, relQuestionIds }: any) => {
              return {
                label: name,
                value: id,
                relQuestionIds,
              };
            }
          ),
        };
      }
    );
    setAllQuestions([...questions, ...hideQuestions]);
    setQuestionList(questions);
    setLoading(false);
  };

  useEffect(() => {
    handleGetQuestion();
  }, []);

  const insertRelatedQuestions = (
    questionId: string,
    relQuestionIds: string
  ) => {
    if (!relQuestionIds) return;
    const ids = relQuestionIds.split(',');
    if (!ids.length) return;

    setQuestionList(prevList => {
      // 找到当前题目的索引
      const idx = prevList.findIndex(q => q.questionId === questionId);
      if (idx === -1) return prevList;

      // 查找要插入的题目
      const toInsert = ids
        .map(id => allQuestions.find(q => q.questionId === id))
        .filter(Boolean)
        .map(
          q =>
            ({
              ...q,
              isDynamic: true,
              parentQuestionId: questionId,
            }) as Question
        );

      // 避免重复插入
      const newList = [...prevList];
      toInsert.forEach((q, i) => {
        if (!newList.find(item => item.questionId === q.questionId)) {
          newList.splice(idx + 1 + i, 0, q);
        }
      });
      return newList;
    });
  };

  const removeRelatedQuestions = (relQuestionIds: string) => {
    if (!relQuestionIds) return;
    const ids = relQuestionIds.split(',').filter(Boolean);
    setQuestionList(prevList =>
      prevList.filter(q => !(q.isDynamic && ids.includes(q.questionId)))
    );
  };

  const mainQuestionIndexes = questionList
    .map((q, idx) => (!q.isDynamic ? idx : -1))
    .filter(idx => idx !== -1);

  return (
    <div className="answer-container">
      <Spin spinning={loading}>
        <div className="answer-main">
          <div className="answer-question-header">{title}</div>

          <div className="answer-question-wrap">
            {questionList.map((item, index) => {
              const currentAnswer = answers.find(
                a => a.questionId === item.questionId
              );

              if (item.type === '1004') {
                return (
                  <SingleSelect
                    key={item.id}
                    title={item.title}
                    options={item.options}
                    styleObj={{
                      display:
                        questionIndex === index ||
                        (item.isDynamic &&
                          item.parentQuestionId ===
                            questionList[questionIndex].questionId)
                          ? 'block'
                          : 'none',
                    }}
                    value={currentAnswer?.optionIds as string}
                    onChange={value =>
                      handleSingleSelectChange(item.questionId, value)
                    }
                  />
                );
              }
              if (item.type === '1005') {
                return (
                  <MultiSelect
                    key={item.id}
                    title={item.title}
                    options={item.options}
                    styleObj={{
                      display:
                        questionIndex === index ||
                        (item.isDynamic &&
                          item.parentQuestionId ===
                            questionList[questionIndex].questionId)
                          ? 'block'
                          : 'none',
                    }}
                    value={currentAnswer?.optionIds as string[]}
                    onChange={values =>
                      handleMultiSelectChange(item.questionId, values)
                    }
                  />
                );
              }

              if (item.type === '1007') {
                return (
                  <RateComponent
                    key={item.id}
                    title={item.title}
                    styleObj={{
                      display:
                        questionIndex === index ||
                        (item.isDynamic &&
                          item.parentQuestionId ===
                            questionList[questionIndex].questionId)
                          ? 'block'
                          : 'none',
                    }}
                    value={currentAnswer?.name || undefined}
                    onChange={value => handleRateChange(item.questionId, value)}
                  />
                );
              }

              if (item.type === '1006' || item.type === '1011') {
                return (
                  <CustomeDatePicker
                    key={item.id}
                    title={item.title}
                    showTime={item.type === '1006'}
                    styleObj={{
                      display:
                        questionIndex === index ||
                        (item.isDynamic &&
                          item.parentQuestionId ===
                            questionList[questionIndex].questionId)
                          ? 'block'
                          : 'none',
                    }}
                    value={currentAnswer?.name || undefined}
                    onChange={value => handleDateChange(item.questionId, value)}
                  />
                );
              }

              if (item.type === '1000') {
                return (
                  <Text
                    key={item.id}
                    title={item.title}
                    styleObj={{
                      display:
                        questionIndex === index ||
                        (item.isDynamic &&
                          item.parentQuestionId ===
                            questionList[questionIndex].questionId)
                          ? 'block'
                          : 'none',
                    }}
                    value={currentAnswer?.name as string}
                    onChange={value => handleTextChange(item.questionId, value)}
                  />
                );
              }
              if (item.type === '1010') {
                return (
                  <SliderComponent
                    key={item.id}
                    title={item.title}
                    styleObj={{
                      display:
                        questionIndex === index ||
                        (item.isDynamic &&
                          item.parentQuestionId ===
                            questionList[questionIndex].questionId)
                          ? 'block'
                          : 'none',
                    }}
                    value={
                      currentAnswer?.name
                        ? parseInt(currentAnswer.name)
                        : undefined
                    }
                    onChange={value =>
                      handleSliderChange(item.questionId, value)
                    }
                  />
                );
              }
              return null;
            })}
          </div>
        </div>
      </Spin>

      <div className="answer-footer">
        <BtnGroup
          onCancel={questionIndex === 0 ? handleCancel : undefined}
          onPrev={questionIndex === 0 ? undefined : handlePrev}
          onNext={
            questionIndex === questionList.length - 1 ? undefined : handleNext
          }
          onComplete={
            questionIndex === questionList.length - 1
              ? handleComplete
              : undefined
          }
          disabledKey={submitting ? 'complete' : ''}
        />
      </div>
    </div>
  );
};

export default Answer;
