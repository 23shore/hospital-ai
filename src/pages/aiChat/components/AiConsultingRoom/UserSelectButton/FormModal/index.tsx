// 新增咨询人 弹窗
import React, { Fragment, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Form, Input, Select, Button, Switch, message } from 'antd';
import PureModal from '@/components/PureModal';
import { useModel } from '@/hooks';
import './index.less';
import { addFamilyMember, getCurrentUserBasicInfo, getDictData, getFamilyMemberDetail, getFamilyMembers } from '@/services/family';

const { Option } = Select;

interface FormValues {
  name: string;
  relationship: string;
  idType: string;
  idNo: string;
  sex?: string;
  dateOfBirth?: string;
  mobilephone: string;
  height: number;
  weight: number;
  isDefault: boolean;
}

interface FormModalRef {
  setIsDisabledSelfRelationship: (value: boolean) => void;
}

interface FormModalProps {
  visible: boolean;
  doType: 'add' | 'edit';
  familyId: string;
  onCancel: () => void;
  onSubmit?: (values: FormValues) => void;
}

const FormModal = forwardRef<FormModalRef, FormModalProps>((props, ref) => {
  const { visible, doType, familyId, onCancel, onSubmit } = props;
  const [form] = Form.useForm();

  const [model] = useModel();

  const IDNO_LENGTH = 18; // 身份证号码长度

  // 如果是本人，查询本人信息之后，如果本人信息里已经有身份证号码和手机号，那么把这2个字段置灰不可改
  const [isDisabledSelfRelationship, setIsDisabledSelfRelationship] = useState<boolean>(false);
  const [isDisabledSelfIdNo, setIsDisabledSelfIdNo] = useState<boolean>(false);
  const [isDisabledSelfMobilephone, setIsDisabledSelfMobilephone] = useState<boolean>(false);

  // 证件类型选项
  const idTypeOptions = [
    { value: '0', label: '居民身份证' },
  ];

  // 关系选项
  const [relationshipOptions, setRelationshipOptions] = useState<any[]>([]);

  const [loading, setLoading] = useState<boolean>(false);

  // 初始化表单数据
  useEffect(() => {
    if (visible) {
      getRelationshipOptions();
      // 编辑的话，获取一下详情并回显
      if (doType === 'edit' && familyId) {
        getDetail();
      }
    }
    return () => {
      form.resetFields();
      setIsDisabledSelfRelationship(false);
      setIsDisabledSelfIdNo(false);
      setIsDisabledSelfMobilephone(false);
    };
  }, [visible, doType, familyId]);

  const getRelationshipOptions = async () => {
    const res0 = await getFamilyMembers({});
    const list = res0.resultObject || [];
    const selfUser = list.find((item: any) => item.relationship === '本人');
    const res = await getDictData({ code: 'person_relation' });
    if (res.resultCode === '0') {
      const _relationshipOptions = res?.resultObject?.map((item: any) => ({
        label: item.name,
        value: item.name,
        disabled: selfUser?.familyId && item.name === '本人',
      }));
      setRelationshipOptions(_relationshipOptions);
    } else {
      message.error(res.resultMsg);
    }
  };

  const getDetail = async () => {
    const res = await getFamilyMemberDetail({ familyId });
    if (res.resultCode === '0') {
      form.setFieldsValue({ ...(res.resultObject || {}), aiDefault: res.resultObject.aiDefault === 1 });
      if (res.resultObject.relationship === '本人') {
        setIsDisabledSelfRelationship(true);
        if (res.resultObject.idNo) {
          setIsDisabledSelfIdNo(true);
        } else {
          setIsDisabledSelfIdNo(false);
        }
        if (res.resultObject.mobilephone) {
          setIsDisabledSelfMobilephone(true);
        } else {
          setIsDisabledSelfMobilephone(false);
        }
      }
    } else {
      message.error(res.resultMsg);
    }
  };

  // 从身份证号解析性别和出生日期
  const parseIdNumber = (idNo: string) => {
    if (!idNo || idNo.length !== IDNO_LENGTH) return { sex: '', dateOfBirth: '' };

    // 提取出生日期 (YYYYMMDD)
    const birthYear = idNo.substring(6, 10);
    const birthMonth = idNo.substring(10, 12);
    const birthDay = idNo.substring(12, 14);
    const dateOfBirth = `${birthYear}-${birthMonth}-${birthDay}`;

    // 提取性别 (倒数第二位，奇数为男，偶数为女)
    const sexCode = parseInt(idNo.substring(16, 17), 10);
    const sex = sexCode % 2 === 1 ? '1' : '2'; // 1:男 2:女

    return { sex, dateOfBirth };
  };

  // 证件类型变化时
  const handleIdTypeChange = (idNo: string, idType: string) => {
    const relationship = form.getFieldValue('relationship');
    if (idNo && idNo.length === IDNO_LENGTH && idType === '0') {
      const { sex, dateOfBirth } = parseIdNumber(idNo);
      if (sex && dateOfBirth) {
        form.setFieldsValue({ sex, dateOfBirth });
      }
    }
    if (idNo && idNo.length === IDNO_LENGTH && relationship === '本人') {
      getSelfUserInfo();
    }
  };

  // 身份证号变化时自动填充性别和出生日期
  const handleIdNumberChange = (idNo: string, idType: string) => {
    const relationship = form.getFieldValue('relationship');
    if (idNo && idNo.length === IDNO_LENGTH && idType === '0') {
      // 获取身份证
      const { sex, dateOfBirth } = parseIdNumber(idNo);
      if (sex && dateOfBirth) {
        form.setFieldsValue({ sex, dateOfBirth });
      }
    }

    if (idNo && idNo.length === IDNO_LENGTH && relationship === '本人') {
      getSelfUserInfo();
    }
  };

  // 获取本人信息
  const getSelfUserInfo = async () => {
    const res = await getCurrentUserBasicInfo({});
    if (res.resultCode === '0') {
      if (res.resultObject.idNo) {
        setIsDisabledSelfIdNo(true);
      } else {
        setIsDisabledSelfIdNo(false);
      }
      if (res.resultObject.mobilephone) {
        setIsDisabledSelfMobilephone(true);
      } else {
        setIsDisabledSelfMobilephone(false);
      }
      const newData: any = {};
      // 身份证号、手机号
      if (res.resultObject.idNo) {
        newData.idNo = res.resultObject.idNo;
        const { sex, dateOfBirth } = parseIdNumber(res.resultObject.idNo);
        newData.sex = sex;
        newData.dateOfBirth = dateOfBirth;
      }
      if (res.resultObject.mobilephone) {
        newData.mobilephone = res.resultObject.mobilephone;
      }
      if (res.resultObject.personName) {
        newData.personName = res.resultObject.personName;
      }
      form.setFieldsValue({
        ...newData,
      });
    }
  };

  // 表单提交的核心逻辑
  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const params = doType === 'edit' ?
        { familyId, ...values, aiDefault: values.aiDefault ? 1 : 0 } :
        { ...values, aiDefault: values.aiDefault ? 1 : 0 };
      // 新增、编辑都用addFamilyMember接口
      setLoading(true);
      addFamilyMember(params).then((res) => {
        setLoading(false);
        if (res.resultCode === '0') {
          message.success('操作成功');
          onSubmit?.({
            ...params,
            familyId: res.resultObject.familyId,
          });
          onCancel();
        }
      });
    });
  };

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    setIsDisabledSelfRelationship,
    setFieldsValue: form.setFieldsValue,
    getSelfUserInfo,
  }));

  return (
    <Fragment>
      <PureModal
        title={doType === 'edit' ? '编辑' : '新增'}
        className={`userSelectFormModal ${model}`}
        width={600}
        open={visible}
        onCancel={onCancel}
        zIndex={1010}
        footer={
          <div className="userModalWrap-footer">
            <Button onClick={onCancel}>
              取消
            </Button>
            <Button loading={loading} type="primary" onClick={handleSubmit}>
              确定
            </Button>
          </div>
        }
      >
        <div className="form-container">
          <Form
            form={form}
            scrollToFirstError
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 15 }}
          >
            <Form.Item
              label="姓名"
              name="personName"
              rules={[
                { required: true, message: '请输入姓名' },
                { max: 50, message: '姓名不能超过50个字符' },
              ]}
            >
              <Input placeholder="请输入" />
            </Form.Item>
            <Form.Item
              label="关系"
              name="relationship"
              rules={[{ required: true, message: '请选择关系' }]}
            >
              <Select placeholder="请输入" disabled={isDisabledSelfRelationship}>
                {relationshipOptions.map(option => {
                  const isShowTip = ((doType === 'add') || (doType === 'edit' && form.getFieldValue('relationship') !== '本人')) && option.disabled;
                  return (
                    <Option key={option.value} value={option.value} disabled={option.disabled}>
                      {option.label}{isShowTip && '（已有本人信息，不可重复添加）'}
                    </Option>
                  );
                })}
              </Select>
            </Form.Item>

            <Form.Item
              label="证件类型"
              name="idType"
              rules={[{ required: true, message: '请选择证件类型' }]}
            >
              <Select onChange={(e) => handleIdTypeChange(form.getFieldValue('idNo'), e)}>
                {idTypeOptions.map(option => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              label="证件号码"
              name="idNo"
              rules={[
                { required: true, message: '请输入证件号码' },
                {
                  validator: (_, value) => {
                    if (!value) return Promise.resolve();
                    const idType = form.getFieldValue('idType');
                    if (idType === '1' && value.length !== IDNO_LENGTH) {
                      return Promise.reject(new Error(`证件号码应为${IDNO_LENGTH}位`));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input
                placeholder="请输入"
                disabled={isDisabledSelfIdNo}
                onChange={(e) => handleIdNumberChange(e.target.value, form.getFieldValue('idType'))}
                style={{ borderColor: '#1890ff' }}
              />
            </Form.Item>
            <Form.Item
              label="性别"
              name="sex"
            >
              <Select
                placeholder="身份证自动获取"
                disabled
                style={{ backgroundColor: '#f5f5f5' }}
              >
                <Option value="1">男</Option>
                <Option value="2">女</Option>
              </Select>
            </Form.Item>
            <Form.Item
              label="出生日期"
              name="dateOfBirth"
            >
              <Input
                placeholder="身份证自动获取"
                disabled
                style={{ backgroundColor: '#f5f5f5' }}
              />
            </Form.Item>
            <Form.Item
              label="手机号"
              name="mobilephone"
              rules={[
                { required: true, message: '请输入手机号' },
                { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码' },
              ]}
            >
              <Input disabled={isDisabledSelfMobilephone} placeholder="请输入" />
            </Form.Item>
            <Form.Item
              label="身高"
              name="height"
              rules={[
                { required: true, message: '请输入身高' },
                {
                  validator: (_, value) => {
                    if (value && (value < 50 || value > 250)) {
                      return Promise.reject(new Error('请输入正确的身高范围（50-250cm）'));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input
                placeholder="请输入"
                suffix="cm"
                type="number"
              />
            </Form.Item>

            <Form.Item
              label="体重"
              name="weight"
              rules={[
                { required: true, message: '请输入体重' },
                {
                  validator: (_, value) => {
                    if (value && (value < 10 || value > 500)) {
                      return Promise.reject(new Error('请输入正确的体重范围（10-500kg）'));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input
                placeholder="请输入"
                suffix="kg"
                type="number"
              />
            </Form.Item>
            <Form.Item
              name="aiDefault"
              valuePropName="checked"
              label="是否默认咨询人"
              style={{ marginBottom: 0 }}
            >
              <Switch />
            </Form.Item>
          </Form>
        </div>
      </PureModal>
    </Fragment>
  );
});

export default FormModal;
