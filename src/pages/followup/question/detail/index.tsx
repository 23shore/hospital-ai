/* eslint-disable react/react-in-jsx-scope */
import { getFollowInstByInstId } from '@/services/followup';
import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'umi';
import SingleSelect from '../components/SingleSelect';
import MultiSelect from '../components/MultiSelect';
import Text from '../components/Text';
import SliderComponent from '../components/Slider';
import RateComponent from '../components/Rate';
import CustomeDatePicker from '../components/CustomeDatePicker';
import './index.less';

const Detail = () => {
  const [searchParams] = useSearchParams();
  const instId = searchParams.get('instId') || '';
  const title = searchParams.get('title') || '';

  const [questionDetail, setQuestionDetail] = useState<any>(null);
  const [hideQuestions, setHideQuestions] = useState<any[]>([]);
  const appearedRelQuestionIdsRef = useRef<Set<string>>(new Set());

  // 查看问卷详情
  const handleViewDetail = async () => {
    if (!instId) return;
    // 重置已出现的问题集合
    appearedRelQuestionIdsRef.current.clear();
    
    try {
      const res = await getFollowInstByInstId({ id: instId });
      const tempQuestionList = (res.resultObject?.questions || []).map(
        (item: any) => {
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
        }
      );
      setQuestionDetail({
        title: res.resultObject?.taskName,
        questions: tempQuestionList,
        answers: res.resultObject?.answers,
      });
      setHideQuestions(res.resultObject?.hideQuestions || []);
    } catch (e) {
      setQuestionDetail(null);
    }
  };

  useEffect(() => {
    handleViewDetail();
  }, []);

  return (
    <div className="question-detail-container">
      {questionDetail &&
      questionDetail.questions &&
      questionDetail.questions.length > 0 ? (
        <div className="question-detail-wrap">
          <div className="question-detail-title">{title}</div>
          {questionDetail.questions.map((item, index) => {
            const currentAnswer = (questionDetail.answers || []).find(
              a => a.id === item.questionId
            );

            const tempOptionStr = (currentAnswer?.optionList || [])
              .filter(opt => currentAnswer.answerInfo.indexOf(opt.id) !== -1)
              .map(opt => opt.relQuestionIds)
              .flat()
              .filter(opt => opt)
              .join(',');

            // 1. 根据id去重 2. 过滤掉之前已经出现过的relQuestions
            const relQuestions = (hideQuestions || [])
              .filter(q => tempOptionStr.includes(q.id))
              .filter(q => !appearedRelQuestionIdsRef.current.has(q.id)) // 过滤掉已经出现过的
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

            if (item.type === '1007') {
              mainNode = (
                <RateComponent
                  key={item.title}
                  title={item.title}
                  value={currentAnswer?.answerInfo as string[]}
                  readOnly
                />
              );
            }

            if (item.type === '1006' || item.type === '1011') {
              mainNode = (
                <CustomeDatePicker
                  key={item.title}
                  title={item.title}
                  value={currentAnswer?.answerInfo as string[]}
                  readOnly
                  showTime={item.type === '1006'}
                />
              );
            }

            if (item.type === '1000') {
              mainNode = (
                <Text
                  key={item.title}
                  title={item.title}
                  value={currentAnswer?.answerInfo as string}
                  readOnly
                />
              );
            }

            if (item.type === '1010') {
              mainNode = (
                <SliderComponent
                  key={item.title}
                  title={item.title}
                  value={currentAnswer?.answerInfo as string}
                  readOnly
                />
              );
            }

            let relNode: any = null;
            relNode = relQuestions.map(rel => {
              const relAnswer = (questionDetail.answers || []).find(
                a => a.id === rel.questionId
              );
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
                return (
                  <Text
                    key={rel.title}
                    title={rel.title}
                    value={relAnswer?.answerInfo as string}
                    readOnly
                  />
                );
              }
              if (item.type === '1010') {
                return (
                  <SliderComponent
                    key={rel.title}
                    title={rel.title}
                    value={relAnswer?.answerInfo as string}
                    readOnly
                  />
                );
              }
              if (item.type === '1007') {
                return (
                  <RateComponent
                    key={item.title}
                    title={item.title}
                    value={currentAnswer?.answerInfo as string[]}
                    readOnly
                  />
                );
              }

              if (item.type === '1006' || item.type === '1011') {
                return (
                  <CustomeDatePicker
                    key={item.title}
                    title={item.title}
                    showTime={item.type === '1006'}
                    value={currentAnswer?.answerInfo as string[]}
                    readOnly
                  />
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
        <div style={{ fontSize: '16px', textAlign: 'center', color: '#888' }}>
          暂无详情
        </div>
      )}
    </div>
  );
};

export default Detail;
