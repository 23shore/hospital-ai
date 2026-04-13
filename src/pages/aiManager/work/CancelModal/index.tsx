// 取消智能体申请
import React, { useEffect, useRef, useState } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormInstance, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import { debounce } from '@/utils/common';
import { handleAgentApplyCancel } from '@/services/AIManager';

export default function CancelModal({
  visible,
  data,
  onSuccess,
  onCancel,
}: {
  visible: boolean;
  data: any;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const formRef = useRef<ProFormInstance>();

  const [btnLoading, setBtnLoading] = useState<boolean>(false);

  const handleUpdate = debounce(async () => {
    const values = await formRef.current?.validateFields();
    setBtnLoading(true);
    const res = await handleAgentApplyCancel(values);
    setBtnLoading(false);
    const { resultCode } = res || {};
    if (resultCode === '0') {
      message.success('操作成功');
      onSuccess();
    }
  });

  useEffect(() => {
    if (visible) {
      formRef.current?.setFieldsValue(data);
    }
  }, [visible, data]);

  return (
    visible && (
      <PureFormModal
        labelCol={{ span: 3 }}
        wrapperCol={{ span: 21 }}
        open={visible}
        title="取消申请"
        width={620}
        formRef={formRef}
        submitter={{
          render: () => [
            <Button key={2} onClick={onCancel}>
              取消
            </Button>,
            <Button loading={btnLoading} key={1} type="primary" htmlType="submit" onClick={handleUpdate}>
              确认取消
            </Button>,
          ],
        }}
        onOpenChange={onCancel}
      >
        {/* <div
          style={{ marginLeft: 70, color: '#1C1C1E', fontSize: 14, lineHeight: '24px' }}
        >
          {`您确定取消申请“${data?.agentName}”吗？`}
        </div> */}

        <ProFormText label="申请id" name="id" placeholder="请输入" hidden />
        <ProFormTextArea
          label="取消原因"
          name="cancelReason"
          placeholder="请输入"
          fieldProps={{ maxLength: 200, showCount: true }}
        />
      </PureFormModal>
    )
  );
}
