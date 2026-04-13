/* eslint-disable */
import {
  Form,
  Modal,
  Input,
  Row,
  Col,
  Radio,
  DatePicker,
  message,
  Spin,
  Button,
  Select,
} from 'antd';
import React, { useState, useEffect } from 'react';
import vConsoleManager from '@/utils/vconsole';
import {
  queryTagList,
  saveByPad,
  queryPersonByKey,
  updatePersonTag,
  getMyFollowUpPlanList,
} from '@/services/followup';
import { ArrowRightOutlined } from '@ant-design/icons';
import './index.less';
import { history } from 'umi';
import TagModal from '../TagModal';
import AddPlanModal from '../AddPlanModal';
import dayjs from 'dayjs';

interface TagItem {
  tagId: string;
  tagName: string;
}

interface AddPatientModalProps {
  onCancel?: () => void;
  onSuccess?: () => void; // 新增成功回调，用于刷新列表
  isEdit?: boolean; // 是否为编辑模式
  patientDetail?: any; // 患者详情数据（编辑模式时传入）
  open?: boolean; // 是否打开
}

const AddPatientModal: React.FC<AddPatientModalProps> = ({
  open,
  onCancel,
  onSuccess,
  isEdit = false,
  patientDetail,
}) => {
  const [form] = Form.useForm();
  const [tags, setTags] = useState<TagItem[]>([]);
  const [tagsLoading, setTagsLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [queryLoading, setQueryLoading] = useState(false);
  const [isExistingUser, setIsExistingUser] = useState(false); // 是否为已存在的用户
  const [planList, setPlanList] = useState<any[]>([]);
  const [planLoading, setPlanLoading] = useState(false);
  const [tagModalOpen, setTagModalOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<TagItem[]>([]);
  const [addPlanModalVisible, setAddPlanModalVisible] = useState(false);

  // 获取标签列表
  const fetchTagList = async () => {
    try {
      setTagsLoading(true);
      const response = await queryTagList();

      // 适配新的返回格式：resultCode: "0" 表示成功
      if (response.resultCode === '0') {
        setTags(response.resultObject || []);
      } else {
        message.error(response.resultMsg || '获取标签列表失败');
      }
    } catch (error) {
      console.error('获取标签列表失败:', error);
      message.error('获取标签列表失败，请稍后重试');
    } finally {
      setTagsLoading(false);
    }
  };

  // 获取随访计划列表
  const fetchPlanList = async (newCreatedPlanId?: string) => {
    try {
      setPlanLoading(true);
      const response = await getMyFollowUpPlanList();

      if (response.resultCode === '0') {
        const plans = response.resultObject || [];
        setPlanList(plans);

        // 如果有新创建的计划ID，自动选中该计划
        if (plans.length > 0) {
          const newPlan = plans.find(
            (plan: any) => plan.configId === newCreatedPlanId
          );
          if (newPlan) {
            form.setFieldsValue({ planId: newCreatedPlanId });
          }
        }
      } else {
        message.error(response.resultMsg || '获取随访计划列表失败');
      }
    } catch (error) {
      console.error('获取随访计划列表失败:', error);
      message.error('获取随访计划列表失败，请稍后重试');
    } finally {
      setPlanLoading(false);
    }
  };

  // 根据手机号查询用户信息
  const queryPersonInfo = async (mobile: string) => {
    // 验证手机号格式
    if (!/^1[0-9]\d{9}$/.test(mobile)) {
      setIsExistingUser(false); // 重置状态
      return; // 手机号格式不正确，不查询
    }

    try {
      setQueryLoading(true);
      const response = await queryPersonByKey({ key: mobile });

      if (
        response.resultCode === '0' &&
        response.resultObject &&
        response.resultObject.personId
      ) {
        const personInfo = response.resultObject;
        console.log('查询到用户信息:', personInfo);

        // 标记为已存在的用户
        setIsExistingUser(true);

        // 填充表单数据
        const formData: any = {
          //   mobile: personInfo.mobile,
          username: personInfo.personName,
          gender: personInfo.sex === '1' ? 'male' : 'female',
        };

        // 处理生日
        if (personInfo.birthDate) {
          try {
            formData.birthday = dayjs(personInfo.birthDate);
          } catch (error) {
            console.warn('生日格式转换失败:', personInfo.birthDate);
          }
        }

        // 处理标签
        if (personInfo.tags && Array.isArray(personInfo.tags)) {
          formData.tags = personInfo.tags.map((tag: any) => tag.tagId);
        }

        // 设置表单值
        form.setFieldsValue(formData);
        message.success('已自动填充用户信息，仅标签可修改');
      } else {
        console.log('未查询到用户信息或查询失败');
        if (isExistingUser) {
          form.resetFields(['username', 'birthday', 'tags']);
          setIsExistingUser(false); // 重置状态
        }
      }
    } catch (error) {
      console.error('查询用户信息失败:', error);
      setIsExistingUser(false); // 重置状态
      // 不显示错误提示，避免干扰用户输入体验
    } finally {
      setQueryLoading(false);
    }
  };

  // 手机号失去焦点处理
  const handleMobileBlur = (e: any) => {
    const mobile = e.target.value?.trim();
    if (mobile) {
      queryPersonInfo(mobile);
    } else {
      setIsExistingUser(false); // 手机号为空时重置状态
    }
  };

  useEffect(() => {
    fetchTagList();
    fetchPlanList();
  }, []);

  // 编辑模式时，初始化表单数据
  useEffect(() => {
    if (isEdit && patientDetail) {
      const formData: any = {
        username: patientDetail.personName,
        gender: patientDetail.sex === '1' ? 'male' : 'female',
        mobile: patientDetail.mobile,
      };

      // 处理生日
      if (patientDetail.birthDate) {
        try {
          formData.birthday = dayjs(patientDetail.birthDate);
        } catch (error) {
          console.warn('生日格式转换失败:', patientDetail.birthDate);
        }
      }

      // 处理标签
      if (patientDetail.tags && Array.isArray(patientDetail.tags)) {
        formData.tags = patientDetail.tags.map((tag: any) => tag.tagId);
      }

      setSelectedTags(
        patientDetail.tags.map((tag: any) => ({
          tagId: tag.tagId,
          tagName: tag.tagName,
        }))
      );

      // 设置表单值
      form.setFieldsValue(formData);
    }
  }, [isEdit, patientDetail, form]);

  // 处理取消
  const handleCancel = () => {
    onCancel?.();
  };

  // 处理标签选择
  const handleTagSelect = (selectedTags: TagItem[]) => {
    setSelectedTags(selectedTags);
  };

  // 打开标签选择弹框
  const handleOpenTagModal = () => {
    setTagModalOpen(true);
  };

  // 保存患者信息
  const savePatient = async (values: any, isFollowUp: boolean = false) => {
    try {
      setSaveLoading(true);

      if (isEdit) {
        // 编辑模式：更新患者标签
        const updateData = {
          tags: selectedTags
            ? selectedTags.map((item: any) => ({ tagId: item.tagId }))
            : [],
          personId: patientDetail?.personId,
          configId: values.planId,
        };

        console.log('更新患者标签:', updateData);
        const response = await updatePersonTag(updateData);

        if (response.resultCode === '0') {
          // message.success('更新成功');
          onSuccess?.(); // 通知父组件刷新列表
          onCancel?.(); // 关闭弹窗
        } else {
          message.error(response.resultMsg || '更新失败');
        }
      } else {
        // 新增模式：保存患者信息
        const saveData = {
          tags: selectedTags
            ? selectedTags.map((item: any) => ({ tagId: item.tagId }))
            : [],
          personName: values.username,
          mobile: values.mobile,
          sex: values.gender === 'male' ? 1 : 2,
          birthday: values.birthday
            ? dayjs(values.birthday).format('YYYY-MM-DD')
            : '',
          configId: values.planId, // 添加随访计划ID
        };

        console.log('保存患者信息:', saveData);
        const { resultObject, resultCode } = await saveByPad(saveData);

        if (resultCode === '0') {
          message.success('保存成功');
          if (isFollowUp) {
            history.push(
              `/followup/question/home?personId=${resultObject?.personId}&planId=${resultObject?.planId}&startDate=${dayjs().format('YYYY-MM-DD')}`
            );
            return;
          }
          onSuccess?.(); // 通知父组件刷新列表
          onCancel?.(); // 关闭弹窗
        } else {
          // message.error(resultMsg || "保存失败");
        }
      }
    } catch (error) {
      console.error('保存患者信息失败:', error);
      message.error('保存失败，请稍后重试');
    } finally {
      setSaveLoading(false);
    }
  };

  // 确定按钮处理
  const handleConfirm = async () => {
    try {
      form.validateFields().then(async values => {
        if (isEdit || isExistingUser) {
          await savePatient(values);
          return;
        }
        await savePatient(values);
      });
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  // 确定并随访按钮处理
  const handleConfirmAndFollowUp = async () => {
    try {
      form.validateFields().then(async values => {
        if (isEdit || isExistingUser) {
          await savePatient(values, true);
          return;
        }
        await savePatient(values, true);
      });
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const handleCreatePlan = () => {
    setAddPlanModalVisible(true);
  };

  const handleAddPlanModalClose = () => {
    setAddPlanModalVisible(false);
  };

  const handleAddPlanSuccess = (newPlan?: any) => {
    setAddPlanModalVisible(false);

    fetchPlanList(newPlan.configId); // 重新获取随访计划列表
  };

  return (
    <>
      <Modal
        width={700}
        className="add-patient-modal"
        footer={null}
        open={open}
        style={{ top: 40 }}
        onCancel={handleCancel}
        loading={tagsLoading}
        confirmLoading={saveLoading}
        maskClosable={false}
      >
        <div className="add-patient-modal-title">
          {isEdit ? '编辑患者' : '新增患者'}
        </div>
        <Form
          form={form}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          initialValues={{
            gender: 'male', // 默认选择男性
          }}
        >
          <div className="add-patient-modal-head">基本信息</div>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                required
                name="mobile"
                label="联系电话"
                rules={[
                  { required: true, message: '请输入联系电话' },
                  { pattern: /^1[0-9]\d{9}$/, message: '请输入正确的手机号码' },
                ]}
              >
                <Input
                  placeholder="请输入联系电话"
                  onBlur={!isEdit ? handleMobileBlur : undefined}
                  suffix={
                    !isEdit && queryLoading ? <Spin size="small" /> : null
                  }
                  disabled={isEdit}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                required
                name="username"
                label="姓名"
                rules={[
                  { required: true, message: '请输入姓名' },
                  { min: 2, max: 50, message: '姓名长度应在2-50个字符之间' },
                ]}
              >
                <Input
                  placeholder="请输入姓名"
                  disabled={isEdit || isExistingUser}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item required name="gender" label="性别">
                <Radio.Group disabled={isEdit || isExistingUser}>
                  <Radio value="male">男</Radio>
                  <Radio value="female">女</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="birthday"
                label="出生日期"
                rules={[{ required: true, message: '请选择出生日期' }]}
              >
                <DatePicker
                  inputReadOnly
                  allowClear={false}
                  placeholder="请选择出生日期"
                  disabled={isEdit || isExistingUser}
                  disabledDate={current => {
                    // 禁用今天以后的日期
                    return current && current > dayjs().endOf('day');
                  }}
                  onFocus={e => {
                    // 阻止输入框获得焦点
                    e.target.blur();
                    console.log('DatePicker input focus 事件被阻止');
                  }}
                  onOpenChange={open => {
                    console.log(
                      '📅 DatePicker 状态变化:',
                      open ? '打开' : '关闭'
                    );

                    if (open) {
                      // 使用VConsole管理器调用Android方法
                      vConsoleManager.disableSoftKeyboard();

                      // 确保所有input失去焦点
                      const activeElement =
                        document.activeElement as HTMLElement;
                      if (activeElement && activeElement.tagName === 'INPUT') {
                        activeElement.blur();
                        console.log('✅ 强制input失去焦点');
                      }
                    }
                  }}
                  onClick={() => {
                    console.log('📅 DatePicker 被点击');
                    // 预防性调用禁用软键盘
                    vConsoleManager.disableSoftKeyboard();
                  }}
                  getPopupContainer={() =>
                    document.getElementsByClassName(
                      'follow-up-page'
                    )[0] as HTMLElement
                  }
                />
              </Form.Item>
            </Col>
          </Row>
          {!isEdit && (
            <>
              <div className="add-patient-modal-head">随访计划</div>
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item
                    name="planId"
                    label="随访计划"
                    labelCol={{ span: 3 }}
                    wrapperCol={{ span: 21 }}
                    rules={[{ required: true, message: '请选择随访计划' }]}
                    extra={
                      planList.length === 0 ? (
                        <span onClick={handleCreatePlan}>
                          暂无随访计划，去创建{' '}
                          <ArrowRightOutlined style={{ marginLeft: 8 }} />
                        </span>
                      ) : null
                    }
                  >
                    <Select
                      placeholder="请选择随访计划"
                      loading={planLoading}
                      options={planList.map(plan => ({
                        label: plan.planName,
                        value: plan.configId,
                      }))}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          <div className="add-patient-modal-head">标签</div>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="tags"
                label=""
                wrapperCol={{ span: 22, offset: 3 }}
              >
                <span
                  className="add-patient-tag-btn"
                  onClick={handleOpenTagModal}
                >
                  选择标签
                </span>
                <div className="add-patient-tag-list">
                  {selectedTags.map(tag => (
                    <span key={tag.tagId} className="add-patient-tag">
                      {tag.tagName}
                    </span>
                  ))}
                </div>
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <div className="add-patient-modal-footer">
          <Button
            disabled={saveLoading}
            type="default"
            className="add-patient-modal-footer-cancel"
            onClick={handleCancel}
          >
            取消
          </Button>
          <Button
            loading={saveLoading}
            className="add-patient-modal-footer-confirm"
            onClick={handleConfirm}
            type="primary"
          >
            {isEdit ? '更新' : '确定'}
          </Button>
          {!isEdit && (
            <Button
              className="add-patient-modal-footer-confirm-follow-up"
              loading={saveLoading}
              onClick={handleConfirmAndFollowUp}
              type="primary"
            >
              确定并随访
            </Button>
          )}
        </div>
      </Modal>

      {/* 标签选择弹框 */}
      {tagModalOpen && (
        <TagModal
          open={tagModalOpen}
          onCancel={() => setTagModalOpen(false)}
          onConfirm={handleTagSelect}
          selectedIds={selectedTags.map(tag => tag.tagId)}
        />
      )}

      {/* 新增随访计划弹框 */}
      {addPlanModalVisible && (
        <AddPlanModal
          open={addPlanModalVisible}
          onCancel={handleAddPlanModalClose}
          onSuccess={handleAddPlanSuccess}
        />
      )}
    </>
  );
};

export default AddPatientModal;
