// 智能体重新申请
import React, { useEffect, useRef, useState } from 'react';
import { ProForm, ProFormCheckbox, ProFormInstance, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import PureModal from '../../components/PureModal';
import { Checkbox, CheckboxChangeEvent, message } from 'antd';
import { getAgentApplyDetail, handleAgentApply } from '@/services/AIManager';
import { debounce } from '@/utils/common';
import { getAuthority } from '@/utils/authorityAiManager';

const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
};

export default function ReapplyModal(props: {
  visible: boolean;
  data: any;
  title: string;
  onOk: () => void;
  onCancel: () => void;
}) {
  const { visible, data, title, onOk, onCancel } = props;
  const formRef = useRef<ProFormInstance>(null);
  const [protocolChecked, setProtocolChecked] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const onChangeProtocol = (e: CheckboxChangeEvent) => {
    setProtocolChecked(e.target.checked);
  };

  const getDetail = async () => {
    setLoading(true);
    const res = await getAgentApplyDetail({ id: data.id });
    setLoading(false);
    const { resultCode, resultObject } = res || {};
    if (resultCode === '0') {
      formRef.current?.setFieldsValue({
        ...resultObject,
        accessType: resultObject.accessType?.split(',') || [],
      });
    }
  };

  const onSubmit = debounce(async () => {
    const values = await formRef.current?.validateFields();
    if (!protocolChecked) {
      message.warning('请先阅读并同意协议');
      return;
    }
    const params = {
      agentId: values?.agentId,
      applyReason: values?.applyReason,
      useScenario: values?.useScenario,
      accessType: values?.accessType?.toString(),
    };
    setLoading(true);
    const res = await handleAgentApply(params);
    setLoading(false);
    const { resultCode } = res || {};
    if (resultCode === '0') {
      message.success('申请成功');
      onOk();
    }
  });

  useEffect(() => {
    if (data?.id) {
      getDetail();
    }
  }, [visible]);
  return (
    visible && (
      <PureModal width={600} title={title} open={visible} okButtonProps={{ loading }} onOk={onSubmit} onCancel={onCancel}>
        <ProForm
          formRef={formRef}
          {...formLayout}
          layout="horizontal"
          submitter={false}
          initialValues={{ userName: getAuthority()?.userName || '登录人员' }}
        >
          <ProFormText hidden label="智能体id" name="agentId" />
          <ProFormText label="申请人" name="userName" readonly />
          <ProFormText label="智能体" name="agentName" readonly />
          <ProFormTextArea
            label="申请理由"
            name="applyReason"
            placeholder="请详细描述您申请使用此智能体的原因和预期用途..."
            rules={[{ required: true, message: '请详细描述您申请使用此智能体的原因和预期用途' }]}
            fieldProps={{
              showCount: true,
              maxLength: 100,
            }}
          />
          <ProFormTextArea
            label="使用场景"
            name="useScenario"
            placeholder="请清晰说明您的使用场景与需求，这将帮助管理员更快处理您的申请......"
            fieldProps={{
              showCount: true,
              maxLength: 100,
            }}
            rules={[{ required: true, message: '请清晰说明您的使用场景与需求，这将帮助管理员更快处理您的申请' }]}
          />
          <ProFormCheckbox.Group
            label="接入方式"
            name="accessType"
            options={[
              { label: 'API', value: '1' },
              { label: 'SDK', value: '2' },
            ]}
            rules={[{ required: true, message: '请至少选择一个接入方式' }]}
          />
          <div style={{ display: 'flex', alignItems: 'flex-start', marginLeft: 12 }}>
            <Checkbox name="protocol" style={{ marginRight: 8 }} checked={protocolChecked} onChange={onChangeProtocol} />
            <div>
              我已阅读并同意
              <span style={{ cursor: 'pointer', color: '#4684FF' }}>《智能体服务使用条款》</span>和
              <span style={{ cursor: 'pointer', color: '#4684FF' }}>《隐私政策》</span>
              ，并承诺仅将智能体用于合法合规的医疗服务场景。
            </div>
          </div>
        </ProForm>
      </PureModal>
    )
  );
}
