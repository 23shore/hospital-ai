// 管理员新增平台管理员
import React, { useEffect, useRef, useState } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormInstance, ProFormText } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import { debounce, initLoginRules, handlePwdEncrypt } from '@/utils/common';
import { handleAgentPlatformUserAdd, validMobile } from '@/services/AIManager';
import { passwordRegNew } from '@/utils/regular';

export default function AddUserModal({
  visible,
  onSuccess,
  onCancel,
}: {
  visible: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const formRef = useRef<ProFormInstance>();

  const [btnLoading, setBtnLoading] = useState<boolean>(false);

  useEffect(() => {
    if (visible) {
      initLoginRules();
    }
  }, [visible]);

  const handleAdd = debounce(async () => {
    const values = await formRef.current?.validateFields();
    values.password = handlePwdEncrypt(values.password);
    values.surePassword = handlePwdEncrypt(values.surePassword);
    setBtnLoading(true);
    const res = await handleAgentPlatformUserAdd(values);
    setBtnLoading(false);
    const { resultCode } = res || {};
    if (resultCode === '0') {
      message.success('新增成功');
      onSuccess();
    }
  });

  const checkMobile = async (mobile: string) => {
    const res = await validMobile({ mobile });
    if (res.resultCode === '0') {
      if (res.resultObject > 0) {
        return Promise.reject(new Error('该手机号已注册'));
      }
      return Promise.resolve('');
    }
    return Promise.reject(new Error('验证手机号失败'));
  };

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
              确认
            </Button>,
          ],
        }}
        onOpenChange={onCancel}
      >
        <ProFormText
          label="用户名"
          name="userName"
          placeholder="请输入"
          rules={[{ required: true, message: '请输入用户名，最多20个字' }]}
          fieldProps={{ maxLength: 20 }}
        />
        <ProFormText
          label="手机号"
          name="mobile"
          placeholder="请输入"
          rules={[
            { required: true, message: '请输入正确的手机号', pattern: /^1[3-9]\d{9}$/ },
            {
              validator: async (_, value) => {
                if (!value || value.length !== 11) return;
                await checkMobile(value);
              },
            },
          ]}
        />
        <ProFormText
          label="密码"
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
          label="确认密码"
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
