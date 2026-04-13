/* eslint-disable react/react-in-jsx-scope */
import {
  Modal,
  Input,
  Checkbox,
  Slider,
  Spin,
  message,
  Rate,
  DatePicker,
} from 'antd';
import { useEffect, useState } from 'react';
import { queryQuestionDetailById } from '@/services/followup';

import './index.less';

interface QuestionDetailProps {
  open: boolean;
  onCancel: () => void;
  questionnaireId?: string; // 问卷ID
}

interface QuestionOption {
  id: string;
  name: string;
  questionId: string;
  relQuestionIds?: string;
}

interface Question {
  id: string;
  name: string;
  type: string;
  notNull?: boolean;
  optionList?: QuestionOption[];
}

interface QuestionnaireDetail {
  id: string;
  name: string;
  doctorName?: string;
  pushTime?: string;
  questionList: Question[];
}

const QuestionDetail = (props: QuestionDetailProps) => {
  const { open, onCancel, questionnaireId } = props;
  const [loading, setLoading] = useState(false);
  const [questionnaireDetail, setQuestionnaireDetail] =
    useState<QuestionnaireDetail | null>(null);

  // 获取问卷详情
  const fetchQuestionnaireDetail = async (id: string) => {
    if (!id) return;

    setLoading(true);
    try {
      const response = await queryQuestionDetailById({ id });
      if (response.resultCode === '0' && response.resultObject) {
        setQuestionnaireDetail(response.resultObject);
      } else {
        message.error(response.resultMsg || '获取问卷详情失败');
      }
    } catch (error) {
      console.error('获取问卷详情失败:', error);
      message.error('获取问卷详情失败');
    } finally {
      setLoading(false);
    }
  };

  // 当弹框打开且有问卷ID时，获取详情
  useEffect(() => {
    if (open && questionnaireId) {
      fetchQuestionnaireDetail(questionnaireId);
    }
  }, [open, questionnaireId]);

  // 渲染问题内容
  const renderQuestionContent = (question: Question) => {
    switch (question.type) {
      case '1000': // 文本输入
        return <Input placeholder="请输入" disabled />;
      case '1005': // 多选题
        return (
          <Checkbox.Group disabled>
            {question.optionList?.map((option: QuestionOption) => (
              <Checkbox key={option.id} value={option.id}>
                {option.name}
              </Checkbox>
            ))}
          </Checkbox.Group>
        );

      case '1007': // 多选题
        return <Rate disabled />;

      case '1006': // 多选题
        return <DatePicker disabled showTime />;

      case '1011': // 多选题
        return <DatePicker disabled />;

      case '1004': // 单选
        return (
          <Checkbox.Group disabled>
            {question.optionList?.map((option: QuestionOption) => (
              <Checkbox key={option.id} value={option.id}>
                {option.name}
              </Checkbox>
            ))}
          </Checkbox.Group>
        );
      case '1010': // 滑块
        return <Slider disabled />;
      default:
        return <Input placeholder="请输入" disabled />;
    }
  };

  return (
    <Modal
      footer={null}
      open={open}
      onCancel={onCancel}
      width={800}
      style={{ top: 40 }}
    >
      <Spin spinning={loading}>
        {questionnaireDetail ? (
          <>
            <div className="question-head">
              <div className="question-title">{questionnaireDetail.name}</div>
            </div>
            <div className="question-content">
              {questionnaireDetail.questionList.map((question: Question) => (
                <div key={question.id} className="question-item">
                  <div className="question-item-title">
                    {question.name}
                    {question.notNull && <span className="required">*</span>}
                  </div>
                  <div className="question-item-content">
                    {renderQuestionContent(question)}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="no-data">
            {loading ? '加载中...' : '暂无问卷详情'}
          </div>
        )}
      </Spin>
    </Modal>
  );
};

export default QuestionDetail;
