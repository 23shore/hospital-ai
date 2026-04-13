// 管理员修改平台管理员密码
import React, { useEffect, useRef, useState } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormInstance, ProFormText } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import { debounce, initLoginRules, handlePwdEncrypt } from '@/utils/common';
import { handleAgentPlatformUserUpdatePwd } from '@/services/AIManager';
import { passwordRegNew } from '@/utils/regular';

export default function UpdateUserPwdModal({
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

  const handleAdd = debounce(async () => {
    const values = await formRef.current?.validateFields();
    values.password = handlePwdEncrypt(values.password);
    values.surePassword = handlePwdEncrypt(values.surePassword);
    setBtnLoading(true);
    const res = await handleAgentPlatformUserUpdatePwd(values);
    setBtnLoading(false);
    const { resultCode } = res || {};
    if (resultCode === '0') {
      message.success('修改成功');
      onSuccess();
    }
  });

  useEffect(() => {
    if (visible) {
      formRef.current?.setFieldsValue(data);
      initLoginRules();
    }
  }, [visible, data]);

  return (
    visible && (
      <PureFormModal
        open={visible}
        title="新增"
        width={600}
        formRef={formRef}
        submitter={{
          render: () => [
            <Button key={2} onClick={onCancel}>
              取消
            </Button>,
            <Button loading={btnLoading} key={1} type="primary" htmlType="submit" onClick={handleAdd}>
              确认修改
            </Button>,
          ],
        }}
        onOpenChange={onCancel}
      >
        <ProFormText label="用户id" name="userId" placeholder="请输入" hidden />
        <ProFormText label="用户名" name="userName" placeholder="请输入" readonly />
        <ProFormText
          label="新密码"
          name="password"
          placeholder="请输入"
          rules={[
            {
              required: true,
              message: '请输入密码，长度为8-32位，必须含大写字母、小写字母和数字',
              pattern: passwordRegNew,
            },
          ]}
          fieldProps={{ minLength: 8, maxLength: 32 }}
        />
        <ProFormText
          label="确认新密码"
          name="surePassword"
          placeholder="请输入"
          rules={[
            {
              required: true,
              message: '请输入密码，长度为8-32位，必须含大写字母、小写字母和数字',
              pattern: passwordRegNew,
            },
          ]}
          fieldProps={{ minLength: 8, maxLength: 32 }}
        />
      </PureFormModal>
    )
  );
}
