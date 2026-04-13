// 创建新账号
import React, { useEffect, useRef, useState } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormInstance, ProFormText } from '@ant-design/pro-components';
import { Button, Checkbox, message } from 'antd';
import { registerAgentUser, validMobile } from '@/services/AIManager';
import CaptchaCode from '../CaptchaCode';
import { emailReg, passwordRegNew, phoneReg } from '@/utils/regular';
import { handlePwdEncrypt, initLoginRules } from '@/utils/common';
import './index.less';


export default function Index({
  visible,
  onCancel,
}: {
  visible: boolean;
  onCancel: () => void;
}) {
  const formRef = useRef<ProFormInstance>(null);
  const timeRef = useRef<any>(null);
  const [mobile, setMobile] = useState<string>('');
  const [isRead, setIsRead] = useState<boolean>(false);

  useEffect(() => {
    if (visible) {
      formRef.current?.resetFields();
      initLoginRules();
    }
  }, [visible]);

  // 勾选用户协议
  const handleCheck = (e: any) => {
    setIsRead(e.target.checked);
  };

  const onSubmit = async (values: any) => {
    if (!isRead) {
      message.warning('请先阅读并同意《用户协议》和《隐私协议》');
      return;
    }
    if (values.password !== values.surePassword) {
      message.warning('两次输入的密码不一致');
      return;
    }

    const params = { ...values };
    params.password = handlePwdEncrypt(values.password);
    params.surePassword = handlePwdEncrypt(values.surePassword);

    const res = await registerAgentUser({
      ...params,
    });
    if (res.resultCode === '0') {
      message.success('创建成功');
      onCancel();
    }
  };

  const onLogin = () => {
    onCancel();
  };

  const onMobileChange = async (e: any) => {
    if (timeRef.current) {
      clearTimeout(timeRef.current);
    }
    const _mobile = e.target.value.trim();
    setMobile(_mobile);
  };

  const checkMobile = async (mobile: string) => {
    if (mobile.length === 11) {
      const res = await validMobile({ mobile });
      if (res.resultCode === '0') {
        if (res.resultObject > 0) {
          return Promise.reject(new Error('该手机号已被注册，请更换手机号注册'));
        }
        return Promise.resolve('');
      }
      return Promise.reject(new Error('验证手机号失败'));
    }
    return Promise.resolve('');
  };

  return (
    <PureFormModal
      open={visible}
      title="创建新账号"
      formRef={formRef}
      width={600}
      onFinish={onSubmit}
      onOpenChange={onCancel}
      submitter={{
        render: (props) => {
          return (
            <div>
              <Button
                htmlType="submit"
                type="primary"
                style={{ height: 44 }}
                onClick={props.submit}
              >
                提交
              </Button>
              <div className="other-link">
                已有账号
                <span className="highlight" onClick={onLogin}>立即登录</span>
              </div>
            </div>
          );
        },
      }}
      className="create-account-modal"
    >
      <ProFormText
        name="userName"
        label="用户名"
        rules={[{ required: true, message: '请输入用户名（限20字）' }]}
        fieldProps={{
          maxLength: 20,
        }}
        placeholder="请输入用户名（限20字）"
      />
      <ProFormText
        name="mobile"
        label="手机号"
        rules={[
          { required: true, message: '请输入手机号' },
          { pattern: phoneReg, message: '请输入正确的手机号' },
          {
            validator: async (_, value) => {
              await checkMobile(value);
            },
          },
        ]}
        placeholder="请输入手机号"
        fieldProps={{
          onChange: onMobileChange,
        }}
      />
      <ProFormText
        name="code"
        label="验证码"
        rules={[{ required: true, message: '请输入验证码' }]}
        placeholder="请输入验证码"
        addonAfter={
          <div className="addonAfter">
            <CaptchaCode
              phone={mobile}
              loginType="register"
              buttonProps={{ type: 'primary' }}
            />
          </div>
        }
      />
      <ProFormText
        name="email"
        label="邮箱"
        rules={[{ required: true, message: '请输入邮箱' }, { pattern: emailReg, message: '请输入正确的邮箱地址' }]}
        placeholder="请输入邮箱"
      />

      <ProFormText
        name="password"
        label="密码"
        rules={[
          { required: true, message: '请输入密码' },
          {
            pattern: passwordRegNew,
            message: '长度需为8-32位，必须含大写字母、小写字母和数字',
          },
        ]}
        placeholder="密码须为8-32位，含大、小写字母和数字"
      />

      <ProFormText
        name="surePassword"
        label="确认密码"
        rules={[
          { required: true, message: '请输入确认密码' },
          { pattern: passwordRegNew, message: '长度需为8-32位，必须含大写字母、小写字母和数字' },
        ]}
        placeholder="密码须为8-32位，含大、小写字母和数字"
      />
      <div className="agreement-wrap">
        <Checkbox checked={isRead} onChange={handleCheck}>
          已阅读并同意
        </Checkbox>
        <span className="highlight">《用户协议》</span>和
        <span className="highlight">《隐私协议》</span>
      </div>
    </PureFormModal>
  );
}
