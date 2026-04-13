import { Modal, Form, Row, Col, Input, Checkbox, Button, message } from 'antd';
import { useState, useEffect } from 'react';
import { EyeOutlined, DeleteOutlined, LinkOutlined } from '@ant-design/icons';
import {
  saveFollowUpPlan,
  getFollowUpPlanDetail,
  queryDictValueByCode,
} from '../../../../services/followup';
import QuestionModal from '../QuestionModal';
import QuestionDetail from '../QuestionDetail';
import './index.less';
const AddPlanModal = (props: any) => {
  const { open, onCancel, configId, onSuccess } = props;

  const [form] = Form.useForm();
  const [saveLoading, setSaveLoading] = useState(false);
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [selectedQuestionnaires, setSelectedQuestionnaires] = useState<any[]>(
    []
  );
  const [selectedTaskTypes, setSelectedTaskTypes] = useState<number[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [taskTypeOptions, setTaskTypeOptions] = useState<any[]>([]);
  const [questionDetailOpen, setQuestionDetailOpen] = useState(false);
  const [selectedQuestionnaireId, setSelectedQuestionnaireId] =
    useState<string>('');

  // 获取检测项目选项
  const fetchTaskTypeOptions = async () => {
    try {
      const response = await queryDictValueByCode({ code: 'task_type' });
      if (response.resultCode === '0') {
        const options =
          response.resultObject?.map((item: any) => ({
            label: item.name,
            value: item.code,
          })) || [];
        setTaskTypeOptions(options);
      } else {
        message.error(response.resultMsg || '获取检测项目失败');
      }
    } catch (error) {
      message.error('获取检测项目失败');
      console.error('获取检测项目失败:', error);
    }
  };

  // 获取编辑详情
  const fetchEditDetail = async () => {
    if (!configId) return;

    try {
      setDetailLoading(true);
      const response = await getFollowUpPlanDetail({ configId });
      if (response.resultCode === '0') {
        const detail = response.resultObject;

        // 转换数据格式
        const questionnaires =
          detail.questionList?.map((item: any) => ({
            id: item.itemId,
            name: item.taskName,
            effective: item.effective,
          })) || [];

        const taskTypes =
          detail.checkList?.map((item: any) => item.taskType) || [];

        // 设置表单数据
        form.setFieldsValue({
          planName: detail.planName,
          questionnaires: questionnaires,
          taskTypes: taskTypes,
        });

        setSelectedQuestionnaires(questionnaires);
        setSelectedTaskTypes(taskTypes);
      } else {
        message.error(response.resultMsg || '获取详情失败');
      }
    } catch (error) {
      message.error('获取详情失败');
      console.error('获取详情失败:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  // 初始化表单数据
  useEffect(() => {
    if (open) {
      if (configId) {
        fetchEditDetail();
      } else {
        form.resetFields();
        setSelectedQuestionnaires([]);
        setSelectedTaskTypes([]);
      }
    }
  }, [open, configId]);

  // 初始化检测项目选项
  useEffect(() => {
    fetchTaskTypeOptions();
  }, []);

  const handleCancel = () => {
    form.resetFields();
    setSelectedQuestionnaires([]);
    setSelectedTaskTypes([]);
    onCancel?.();
  };

  // 保存随访计划
  const handleSave = async () => {
    try {
      // 手动设置表单值用于验证
      form.setFieldsValue({
        questionnaires: selectedQuestionnaires,
        taskTypes: selectedTaskTypes,
      });

      form.validateFields().then(async values => {
        setSaveLoading(true);

        const saveData = {
          configId: configId || '',
          planName: values.planName,
          questionnaireIds: selectedQuestionnaires.map(item => item.id),
          taskTypes: selectedTaskTypes,
        };

        const response = await saveFollowUpPlan(saveData);
        if (response.resultCode === '0') {
          message.success(configId ? '编辑成功' : '新增成功');

          // 如果是新增操作，传递新创建的计划信息
          if (!configId && response.resultObject) {
            const newPlan = {
              configId: response.resultObject,
              planName: values.planName,
            };
            onSuccess?.(newPlan);
          } else {
            onSuccess?.();
          }

          handleCancel();
        } else {
          message.error(response.resultMsg || '保存失败');
        }
      });
    } catch (error) {
      console.error('保存随访计划失败:', error);
      message.error('保存失败');
    } finally {
      setSaveLoading(false);
    }
  };

  // 处理问卷选择
  const handleQuestionnaireSelect = (questionnaires: any[]) => {
    console.log(questionnaires);
    setSelectedQuestionnaires(
      questionnaires.map(item => ({
        id: item.id,
        name: item.name,
        effective: 1,
      }))
    );
    setQuestionModalOpen(false);
  };

  // 删除问卷
  const handleDeleteQuestionnaire = (questionnaireId: string) => {
    setSelectedQuestionnaires(prev =>
      prev.filter(item => item.id !== questionnaireId)
    );
  };

  return (
    <>
      <Modal
        width={680}
        className="add-plan-modal"
        footer={null}
        open={open}
        style={{ top: 40 }}
        onCancel={handleCancel}
        loading={detailLoading}
        confirmLoading={saveLoading}
        maskClosable={false}
      >
        <div className="add-plan-modal-title">
          {configId ? '编辑随访计划' : '新增随访计划'}
        </div>
        <Form
          form={form}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 20 }}
          initialValues={{
            gender: 'male', // 默认选择男性
          }}
        >
          <div className="add-plan-modal-head">基本信息</div>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                required
                name="planName"
                label="计划名称"
                rules={[
                  { required: true, message: '请输入计划名称' },
                  { max: 100, message: '计划名称不能超过100个字符' },
                  {
                    pattern: /^[^\s]+$/,
                    message: '计划名称不能包含空格',
                  },
                  {
                    pattern:
                      /^[\u4e00-\u9fa5a-zA-Z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]+$/,
                    message: '计划名称只能包含中英文、数字和特殊符号',
                  },
                ]}
              >
                <Input placeholder="请输入计划名称" />
              </Form.Item>
            </Col>
          </Row>
          <div className="add-plan-modal-head">计划内容</div>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                required
                name="questionnaires"
                label="问诊信息"
                rules={[{ required: true, message: '请选择问诊信息' }]}
              >
                <div className="add-plan-questionnaire-box">
                  <span
                    className="add-plan-modal-select-btn"
                    onClick={() => setQuestionModalOpen(true)}
                  >
                    选择问诊
                  </span>
                  {selectedQuestionnaires.map(item => (
                    <div key={item.id} className="questionnaire-item">
                      <div
                        className={`questionnaire-item-title ${item.effective === 0 ? 'red' : ''}`}
                      >
                        <LinkOutlined style={{ marginRight: 8 }} />
                        {item.name}
                      </div>
                      <div className="questionnaire-item-btns">
                        {item.effective === 1 && (
                          <span
                            className="questionnaire-item-btn"
                            onClick={() => {
                              setSelectedQuestionnaireId(item.id);
                              setQuestionDetailOpen(true);
                            }}
                          >
                            <EyeOutlined />
                          </span>
                        )}

                        <span
                          className="questionnaire-item-btn"
                          onClick={() => handleDeleteQuestionnaire(item.id)}
                        >
                          <DeleteOutlined />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                required
                name="taskTypes"
                label="检测项目"
                rules={[{ required: true, message: '请选择检测项目' }]}
              >
                <Checkbox.Group
                  value={selectedTaskTypes}
                  onChange={checkedValues =>
                    setSelectedTaskTypes(checkedValues as number[])
                  }
                >
                  {taskTypeOptions.map(option => (
                    <Checkbox key={option.value} value={option.value}>
                      {option.label}
                    </Checkbox>
                  ))}
                </Checkbox.Group>
              </Form.Item>
            </Col>
          </Row>
          <div className="add-plan-modal-footer">
            <Button
              disabled={saveLoading}
              type="default"
              className="add-plan-modal-footer-cancel"
              onClick={handleCancel}
            >
              取消
            </Button>
            <Button
              disabled={saveLoading}
              className="add-plan-modal-footer-confirm"
              onClick={handleSave}
              loading={saveLoading}
              type="primary"
            >
              保存
            </Button>
          </div>
        </Form>
      </Modal>
      {questionModalOpen && (
        <QuestionModal
          open={questionModalOpen}
          onCancel={() => setQuestionModalOpen(false)}
          onConfirm={handleQuestionnaireSelect}
          selectedIds={selectedQuestionnaires.map(item => item.id)}
        />
      )}

      {questionDetailOpen && (
        <QuestionDetail
          open={questionDetailOpen}
          onCancel={() => setQuestionDetailOpen(false)}
          questionnaireId={selectedQuestionnaireId}
        />
      )}
    </>
  );
};

export default AddPlanModal;
