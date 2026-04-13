import './index.less';
import { getThemeImg } from '@/pages/aiChat/theme';
import { Button, Checkbox, Divider, Form, Input, message, Modal } from 'antd';
import { phoneReg } from '@/utils/regular';
import CaptchaBtn from './components/Captcha';
import { loginResidentsByMobile } from '@/services/login';
import { setAuthority } from '@/utils/authority';
// import { history } from 'umi';
import React, { useState } from 'react';
import { getUrlParams } from '@/utils/common';

export default function LoginDialog(props: { onClose: () => void }) {
  const { onClose } = props;

  const themeImg = getThemeImg();

  const [form] = Form.useForm();

  // 当前输入的手机号
  const [phone, setPhone] = useState<string>('');

  // 已阅读
  const [isRead, setIsRead] = useState<boolean>(false);

  // btnLoading
  const [btnLoading, setBtnLoading] = useState<boolean>(false);

  // 勾选用户协议
  const handleCheck = (e: any) => {
    setIsRead(e.target.checked);
  };

  // 提交登录
  const handleSubmit = (values: any) => {
    if (!isRead) {
      message.warning('请阅读并勾选用户协议！');
      return;
    }
    const params: any = {
      ...values,
    };
    setBtnLoading(true);
    loginResidentsByMobile(params).then((res: any) => {
      const { resultCode, resultObject } = res;
      if (resultCode === '0') {
        const params = getUrlParams();
        setAuthority(resultObject);
        // history.replace(`/aiChat?model=${params?.model || 'lingShan'}`);
        location.href = `/aiChat?model=${params?.model || 'lingShan'}`;
      }
      setBtnLoading(false);
    });
  };

  return (
    <Modal
      className="login-dialog"
      open
      closable={false}
      footer={null}
      onCancel={() => {
        onClose();
      }}
      centered
      width={912}
    >
      <div className="login-dialog-wrap">
        <div className="img-wrap">
          <img src={themeImg.login} alt="" />
        </div>
        <div className="content">
          <div className="login-title">欢迎登录</div>
          <Form form={form} onFinish={handleSubmit}>
            <Form.Item
              name="mobile"
              rules={[
                { required: true, message: '请输入手机号' },
                {
                  pattern: phoneReg,
                  message: '请输入正确的手机号',
                },
              ]}
            >
              <Input
                className="input"
                placeholder="请输入手机号"
                onChange={(e) => {
                  setPhone(e.target.value);
                }}
              />
            </Form.Item>
            <Form.Item name="code" rules={[{ required: true, message: '请输入验证码' }]}>
              <Input
                className="input"
                placeholder="请输入验证码"
                addonAfter={
                  <>
                    <Divider type="vertical" />
                    <CaptchaBtn phone={phone} />
                  </>
                }
              />
            </Form.Item>
            <Button
              className="btn-submit"
              type="primary"
              shape="round"
              block
              htmlType="submit"
              loading={btnLoading}
            >
              登录
            </Button>
          </Form>
          <div className="agreement-wrap">
            <Checkbox checked={isRead} onChange={handleCheck}>
              已阅读并同意
            </Checkbox>
            <span className="highlight">《用户协议》</span>和
            <span className="highlight">《隐私协议》</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
