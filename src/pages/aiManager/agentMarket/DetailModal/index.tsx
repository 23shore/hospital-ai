// 智能体详情
import React, { useEffect, useRef } from 'react';
import { ProForm, ProFormInstance, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import PureModal from '../../components/PureModal';

const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
};

const agentNameOptions = [
  { label: '医疗诊断', value: 1 },
  { label: '治疗管理', value: 2 },
  { label: '病历管理', value: 3 },
  { label: '健康咨询', value: 4 },
];

export default function DetailModal(props: { visible: boolean; data: any; onCancel: () => void }) {
  const { visible, data, onCancel } = props;
  const formRef = useRef<ProFormInstance>(null);

  useEffect(() => {
    formRef.current?.setFieldsValue(data);
  }, [visible, data]);
  return (
    visible && (
      <PureModal width={600} title="智能体查看" open={visible} footer={false} onCancel={onCancel} isDetail>
        <ProForm formRef={formRef} {...formLayout} layout="horizontal" submitter={false}>
          <ProFormText label="智能体名称" name="name" readonly />
          <ProFormSelect label="智能体分类" name="category" options={agentNameOptions} readonly />
          <ProFormTextArea label="相关描述" name="description" readonly />
        </ProForm>
      </PureModal>
    )
  );
}
