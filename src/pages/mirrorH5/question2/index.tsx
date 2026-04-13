import './index.less';
/* eslint-disable react/react-in-jsx-scope */
import { Input, Checkbox, Slider, Spin, message, Rate, DatePicker, Button, Row, Col, Radio } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { history, useSearchParams } from 'umi';
import { ProForm, ProFormInstance, ProFormText } from '@ant-design/pro-components';
import { debounce } from '@/utils/common';
import { saveMirrorAnswerInfoTg, queryQuestionDetailByQuestionnaireIdTg } from '@/services/mirrorH5';
import NoData from '@/components/NoData';
import dayjs from 'dayjs';

interface QuestionOption {
  id: string;
  name: string;
  questionId: string;
  relQuestionIds?: string;
  isInputable?: number; // 1表示选择该选项后需要额外输入
}

interface Question {
  id: string;
  name: string;
  type: string;
  notNull: string;
  optionList?: QuestionOption[];
  answerInfo?: string; // 用户答案：单选/多选为选项ID（逗号分隔），其他类型为直接值
  optionContent?: Record<string, string>; // 选项的额外输入内容，key为选项ID，value为输入内容
}

interface QuestionnaireDetail {
  id: string;
  name: string;
  doctorName?: string;
  pushTime?: string;
  questionList: Question[];
}

// 搜索表单默认栅格比例
const formLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const QuestionDetail = () => {
  const [searchParams] = useSearchParams();
  const personId = searchParams.get('personId') || ''; // 报告ID，测试用-1255452386071273472
  const questionnaireId = searchParams.get('questionnaireId') || '10023303322'; // 问卷ID，测试用-10023303322
  const formRef = useRef<ProFormInstance>();
  const [loading, setLoading] = useState<boolean>(false);
  const [questionnaireDetail, setQuestionnaireDetail] = useState<QuestionnaireDetail | null>(null);
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);
  const [initialFormValues, setInitialFormValues] = useState<any>({});

  // 获取问卷详情
  const fetchQuestionnaireDetail = async (id: string) => {
    if (!id) return;

    setLoading(true);
    try {
      const response = await queryQuestionDetailByQuestionnaireIdTg({ personId, questionnaireId });
      if (response.resultCode === '0' && response.resultObject) {
        setQuestionnaireDetail(response.resultObject);

        // 初始化表单值
        const initialValues: any = {};
        response.resultObject.questionList?.forEach((question: Question) => {
          if (question.answerInfo) {
            if (question.type === '1004') {
              // 单选题：直接使用选项ID
              initialValues[question.id] = question.answerInfo;
            } else if (question.type === '1005') {
              // 多选题：将逗号分隔的字符串转为数组
              initialValues[question.id] = question.answerInfo.split(',').filter(Boolean);
            } else if (question.type === '1006') {
              // 日期时间选择器：转为dayjs对象
              initialValues[question.id] = question.answerInfo ? dayjs(question.answerInfo) : undefined;
            } else if (question.type === '1011') {
              // 日期选择器：转为dayjs对象
              initialValues[question.id] = question.answerInfo ? dayjs(question.answerInfo) : undefined;
            } else {
              // 其他类型：直接使用值
              initialValues[question.id] = question.answerInfo;
            }
          }

          // 初始化选项的额外输入内容
          if (question.optionContent) {
            Object.keys(question.optionContent).forEach(optionId => {
              initialValues[`${question.id}_option_${optionId}`] = question.optionContent![optionId];
            });
          }
        });

        console.log('初始化表单值:', initialValues);

        // 设置初始表单值
        setInitialFormValues(initialValues);
      }
    } catch (error) {
      console.error('获取问卷详情失败:', error);
      // message.error('获取问卷详情失败');
    } finally {
      setLoading(false);
    }
  };

  // 提交
  const onSubmit = debounce(async () => {
    if (submitLoading) {
      return;
    }

    const values = await formRef.current?.validateFields?.();

    const formList = questionnaireDetail?.questionList || [];

    const optionList = formList.map((item: any) => {
      // 填空, 传name
      if (item.type === '1000') {
        return {
          questionId: item.id,
          name: values?.[item.id] || '',
        };
      }

      // 收集选项的额外输入内容
      const optionContent: Record<string, string> = {};
      if (item.type === '1004' || item.type === '1005') {
        item.optionList?.forEach((option: QuestionOption) => {
          if (option.isInputable === 1) {
            const inputContent = values?.[`${item.id}_option_${option.id}`];
            if (inputContent) {
              optionContent[option.id] = inputContent;
            }
          }
        });
      }

      // 多选转字符串
      if (item.type === '1005') {
        return {
          questionId: item.id,
          optionIds: values?.[item.id]?.toString() || '',
          optionContent: Object.keys(optionContent).length > 0 ? optionContent : undefined,
        };
      }

      // 单选
      if (item.type === '1004') {
        return {
          questionId: item.id,
          optionIds: values?.[item.id],
          optionContent: Object.keys(optionContent).length > 0 ? optionContent : undefined,
        };
      }

      // 日期时间选择器：转为字符串
      if (item.type === '1006') {
        return {
          questionId: item.id,
          optionIds: values?.[item.id] ? values[item.id].format('YYYY-MM-DD HH:mm:ss') : '',
        };
      }

      // 日期选择器：转为字符串
      if (item.type === '1011') {
        return {
          questionId: item.id,
          optionIds: values?.[item.id] ? values[item.id].format('YYYY-MM-DD') : '',
        };
      }

      // 其他类型
      return {
        questionId: item.id,
        optionIds: values?.[item.id],
      };
    });

    const params = {
      personId,
      questionnaireId,
      optionList,
    };

    setSubmitLoading(true);

    const res: any = await saveMirrorAnswerInfoTg(params);

    const { resultCode } = res;
    if (resultCode === '0') {
      message.success('提交成功');
      history.push('/mirrorH5/questionSuccess');
    }

    setSubmitLoading(false);
  }, 200);

  // 当弹框打开且有问卷ID时，获取详情
  useEffect(() => {
    document.title = '问卷';
    if (questionnaireId) {
      fetchQuestionnaireDetail(questionnaireId);
    }
  }, [questionnaireId]);

  // 当初始值变化时，更新表单
  useEffect(() => {
    if (Object.keys(initialFormValues).length > 0 && formRef.current) {
      formRef.current.setFieldsValue(initialFormValues);
      console.log('表单值已更新:', formRef.current.getFieldsValue());
    }
  }, [initialFormValues]);

  // 渲染问题内容
  const renderQuestionContent = (question: Question, index: number) => {
    if (question.id === '10337') {
      // 姓名
      return null;
    }
    if (question.id === '10338') {
      // 工号
      return null;
    }
    switch (question.type) {
      case '1000': // 文本输入
        return (
          <ProForm.Item
            name={question.id}
            label={<div className="labelTitle">{`${index}. ${question.name}`}</div>}
            rules={[{ required: question.notNull === '1', message: '请输入' }]}
          >
            <Input.TextArea className="questionText" placeholder="请输入，最多200字" maxLength={200} />
          </ProForm.Item>
        );
      case '1004': // 单选
        return (
          <div>
            <div className="labelTitle" style={{ marginBottom: 8 }}>{`${index}. ${question.name}`}</div>
            <ProForm.Item name={question.id} rules={[{ required: question.notNull === '1', message: '请选择' }]}>
              <Radio.Group style={{ width: '100%' }}>
                <Row>
                  {question.optionList?.map((option: QuestionOption) => (
                    <Col span={24} key={option.id}>
                      <Radio value={option.id}>{option.name}</Radio>
                      {/* 该选项的额外输入框 */}
                      <ProForm.Item
                        noStyle
                        shouldUpdate={(prevValues: any, currentValues: any) =>
                          prevValues[question.id] !== currentValues[question.id]
                        }
                      >
                        {({ getFieldValue }: any) => {
                          const selectedValue = getFieldValue(question.id);
                          if (option.isInputable === 1 && selectedValue === option.id) {
                            return (
                              <ProForm.Item
                                name={`${question.id}_option_${option.id}`}
                                style={{ marginLeft: 24, marginTop: 8, marginBottom: 0 }}
                              >
                                <Input.TextArea placeholder="请输入" maxLength={200} rows={3} />
                              </ProForm.Item>
                            );
                          }
                          return null;
                        }}
                      </ProForm.Item>
                    </Col>
                  ))}
                </Row>
              </Radio.Group>
            </ProForm.Item>
          </div>
        );
      case '1005': // 多选题
        return (
          <div>
            <div className="labelTitle" style={{ marginBottom: 8 }}>{`${index}. ${question.name}`}</div>
            <ProForm.Item name={question.id} rules={[{ required: question.notNull === '1', message: '请选择' }]}>
              <Checkbox.Group style={{ width: '100%' }}>
                <Row>
                  {question.optionList?.map((option: QuestionOption) => (
                    <Col span={24} key={option.id}>
                      <Checkbox value={option.id}>{option.name}</Checkbox>
                      {/* 该选项的额外输入框 */}
                      <ProForm.Item
                        noStyle
                        shouldUpdate={(prevValues: any, currentValues: any) =>
                          prevValues[question.id] !== currentValues[question.id]
                        }
                      >
                        {({ getFieldValue }: any) => {
                          const selectedValues = getFieldValue(question.id) || [];
                          if (option.isInputable === 1 && selectedValues.includes(option.id)) {
                            return (
                              <ProForm.Item
                                name={`${question.id}_option_${option.id}`}
                                style={{ marginLeft: 24, marginTop: 8, marginBottom: 0 }}
                              >
                                <Input.TextArea placeholder="请输入" maxLength={200} rows={3} />
                              </ProForm.Item>
                            );
                          }
                          return null;
                        }}
                      </ProForm.Item>
                    </Col>
                  ))}
                </Row>
              </Checkbox.Group>
            </ProForm.Item>
          </div>
        );

      case '1007': // 评分
        return (
          <ProForm.Item
            name={question.id}
            label={<div className="labelTitle">{`${index}. ${question.name}`}</div>}
            rules={[{ required: question.notNull === '1', message: '请选择' }]}
          >
            <Rate />
          </ProForm.Item>
        );

      case '1006': // 日期时间选择器
        return (
          <ProForm.Item
            name={question.id}
            label={<div className="labelTitle">{`${index}. ${question.name}`}</div>}
            rules={[{ required: question.notNull === '1', message: '请选择' }]}
          >
            <DatePicker showTime />
          </ProForm.Item>
        );

      case '1011': // 日期选择器
        return (
          <ProForm.Item
            name={question.id}
            label={<div className="labelTitle">{`${index}. ${question.name}`}</div>}
            rules={[{ required: question.notNull === '1', message: '请选择' }]}
          >
            <DatePicker />
          </ProForm.Item>
        );

      case '1010': // 滑块
        return (
          <ProForm.Item
            name={question.id}
            label={<div className="labelTitle">{`${index}. ${question.name}`}</div>}
            rules={[{ required: question.notNull === '1', message: '请选择' }]}
          >
            <Slider />
          </ProForm.Item>
        );

      default:
        return (
          <ProForm.Item
            name={question.id}
            label={<div className="labelTitle">{`${index}. ${question.name}`}</div>}
            rules={[{ required: question.notNull === '1', message: '请输入' }]}
          >
            <Input placeholder="请输入" />
          </ProForm.Item>
        );
    }
  };

  return (
    <Spin spinning={loading} size="large">
      <div className="questionContainer">
        {!loading && !questionnaireDetail ? (
          <div className="no-data-wrap">
            <NoData text="暂无问卷详情" />
          </div>
        ) : (
          <div className="questionForm">
            <div className="questionFormTitle">
              感谢您体验「浩鲸小杏仁」体质辨识！为持续优化服务，诚邀您花3分钟填写问卷。为感谢您的宝贵建议，我们会从认真填写的反馈中抽取幸运用户，献上精美礼物一份！
            </div>
            {questionnaireDetail && (
              <ProForm submitter={false} formRef={formRef} layout="vertical" initialValues={initialFormValues} {...formLayout}>
                <div className="labelTitle">1.信息填写</div>
                <div className="questionItem">
                  <ProFormText name="10337" placeholder="请输入您的姓名" />
                </div>
                <div className="questionItem">
                  <ProFormText className="questionItem" name="10338" placeholder="请输入您的工号" />
                </div>
                {questionnaireDetail.questionList.map((question: Question, index: number) => (
                  <div key={index} className="questionItem">
                    {renderQuestionContent(question, index)}
                  </div>
                ))}
                <div className="questionSubmit">
                  <Button type="primary" onClick={onSubmit} loading={submitLoading}>
                    提交
                  </Button>
                </div>
              </ProForm>
            )}
          </div>
        )}
      </div>
    </Spin>
  );
};

export default QuestionDetail;
