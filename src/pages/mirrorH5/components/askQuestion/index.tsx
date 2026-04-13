import './index.less';
import { getQuestion, submitQuestion, finalAnalysis } from '@/services/selfTest';
import { debounce } from '@/utils/common';
import { message, Radio, Spin } from 'antd';
import React, { useEffect, useState } from 'react';
import { history } from 'umi';

export default function AskQuestion({ reportId, personId }: { reportId: string; personId: string }) {
  // 问诊
  const [questionLoading, setQuestionLoading] = useState<boolean>(false);
  const [questionList, setQuestionList] = useState<any>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(1);
  const [currentItem, setCurrentItem] = useState<any>({});
  const [questionSubmitLoading, setQuestionSubmitLoading] = useState<boolean>(false);

  const getQuestionList = async (reportId: string) => {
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

  // 下一题
  // const nextQuestion = () => {
  //   if (questionLoading) return;

  //   const currentQuestion = questionList[currentIndex - 1];
  //   if (!currentQuestion) {
  //     message.warning('当前题目未完成');
  //     return;
  //   }

  //   if (currentIndex === questionList.length) return;
  //   setCurrentIndex(currentIndex + 1);
  //   setCurrentItem(questionList[currentIndex]);
  // };

  // 选项改变
  const handleQuestionChange = (e: any) => {
    const newQuestion = {
      ...currentItem,
      value: e.target.value,
    };
    const newList = questionList.map((item: any) => {
      if (item.questionId === currentItem.questionId) {
        return newQuestion;
      }
      return item;
    });
    setQuestionList(newList);

    if (currentIndex === newList.length) {
      setCurrentItem(newList[currentIndex - 1]);
      // 最后一题时，提交表单
      onSubmit(newList);
    } else {
      setCurrentIndex(currentIndex + 1);
      setCurrentItem(newList[currentIndex]);
    }
  };

  // 提交表单
  const onSubmit = debounce(async (questionList: any[]) => {
    if (questionSubmitLoading || questionLoading) {
      return;
    }

    const index = questionList?.findIndex((item: any) => !item.value);
    if (index > -1) {
      message.warning(`第${index + 1}题未完成`);
      return;
    }

    const params: any = {
      reportId,
      personId,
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
      const finalAnalysisRes: any = await finalAnalysis({ reportId });
      const { resultCode: finalAnalysisResultCode } = finalAnalysisRes;
      if (finalAnalysisResultCode === '0') {
        fetch('/app/digital-human/recommendPlans', {
          method: 'post',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(reportId),
        });
      }

      const { resultCode } = res;
      if (resultCode === '0') {
        message.success('提交成功');
        setTimeout(() => {
          history.push(`/mirrorH5/corporeityReport?reportId=${reportId}`);
        }, 1000);
      } else {
        setQuestionSubmitLoading(false);
        setQuestionList([]);
        setCurrentIndex(1);
        setCurrentItem({});
      }
    } catch (error) {
      message.error('网络错误，请重试');
    } finally {
      setQuestionSubmitLoading(false);
    }
  });

  useEffect(() => {
    getQuestionList(reportId);
  }, [reportId]);
  return (
    <div className="askQuestionContainer">
      <Spin spinning={questionLoading || questionSubmitLoading}>
        <div className="card-content-ask-wrap">
          {questionList?.length > 0 && (
            <div className="card-content-ask-title">{`第${currentIndex}/${questionList?.length}题`}</div>
          )}
          <div className="card-content-ask">
            {questionList?.length > 0 && <span>{`${currentIndex}、${currentItem.questionName}`}</span>}
            <Radio.Group
              className="radio-group"
              value={currentItem.value}
              options={currentItem.options || []}
              onChange={handleQuestionChange}
            />
          </div>
        </div>
      </Spin>
    </div>
  );
}
