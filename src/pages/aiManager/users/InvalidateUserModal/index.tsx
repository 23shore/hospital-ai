// 管理员将用户账号设置为失效状态
import React, { useEffect, useRef, useState } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormInstance, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import { debounce } from '@/utils/common';
import { handleAgentPlatformUserStateUpdate } from '@/services/AIManager';

export default function InvalidateUserModal({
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
    const res = await handleAgentPlatformUserStateUpdate({
      ...values,
      state: 'D',
    });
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
        open={visible}
        title="失效"
        width={600}
        formRef={formRef}
        submitter={{
          render: () => [
            <Button key={2} onClick={onCancel}>
              取消
            </Button>,
            <Button loading={btnLoading} key={1} type="primary" htmlType="submit" onClick={handleUpdate}>
              确认失效
            </Button>,
          ],
        }}
        onOpenChange={onCancel}
      >
        <div
          style={{ marginLeft: 70, color: '#1C1C1E', fontSize: 14, lineHeight: '24px' }}
        >
          {`您确定将用户“${data?.userName}”的账号设置为失效状态吗？`}
        </div>
        <div style={{ marginLeft: 70, marginBottom: 16, color: '#979797', fontSize: 14, lineHeight: '24px' }}>
          账号失效后，用户将无法登录系统，请谨慎操作
        </div>

        <ProFormText label="用户id" name="userId" placeholder="请输入" hidden />
        <ProFormTextArea label="失效原因" name="reason" placeholder="请输入" fieldProps={{ maxLength: 200, showCount: true }} />
      </PureFormModal>
    )
  );
}
