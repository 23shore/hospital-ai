// 拒绝
import React, { useEffect, useRef } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormInstance, ProFormTextArea } from '@ant-design/pro-components';
import { message } from 'antd';
import { auditApply } from '@/services/AIManager';

export default function Index({
  visible,
  rowData,
  onOk,
  onCancel,
}: {
  visible: boolean;
  rowData: any;
  onOk: () => void;
  onCancel: () => void;
}) {
  const formRef = useRef<ProFormInstance>();

  useEffect(() => {
    if (visible) {
      console.log(rowData);
    }
  }, [visible]);

  const onSubmit = async (values: any) => {
    const params = {
      applyId: rowData?.id,
      applyStatus: 2, // 1-已批准，2-已拒绝
      ...values,
    };
    const res = await auditApply(params);
    if (res.resultCode === '0') {
      message.success('审批操作成功');
      onOk();
    }
  };

  return (
    visible &&
    <PureFormModal
      open={visible}
      title="拒绝"
      initialValues={{}}
      width={600}
      labelCol={{ span: 'auto' }}
      wrapperCol={{ span: 'auto' }}
      formRef={formRef}
      onFinish={onSubmit}
      onOpenChange={onCancel}
    >
      <ProFormTextArea
        name="rejectReason"
        label="拒绝原因"
        rules={[{ required: true, message: '请输入拒绝原因' }]}
        placeholder="请详细描述拒绝原因，帮助申请人理解审核标准和改进方向(限制100字)"
        fieldProps={{
          autoSize: {
            minRows: 5,
            maxRows: 10,
          },
          maxLength: 100,
        }}
      />
    </PureFormModal>
  );
}
