// 图形验证码
import React, { Fragment, useState } from 'react';
import { Button, ButtonProps, Divider, Form, Input, Modal, Spin, message } from 'antd';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import { queryCaptcha, sendLoginVerifyCode } from '@/services/AIManager';
import { phoneReg } from '@/utils/regular';
import FingerprintJS from '@fingerprintjs/fingerprintjs';


import './index.less';

const CaptchaBtn = (props: {
  // 手机号
  phone: string;
  loginType: 'login' | 'register'; // LOGIN("login", "登录"), REGISTER("register", "注册"),
  buttonProps?: ButtonProps
}) => {
  const { phone, loginType, buttonProps = {} } = props;

  const [form] = Form.useForm();

  const [uuid, setUuid] = useState<string>('');

  // 图形验证码加载中
  const [loading, setLoading] = useState<boolean>(true);

  // 图形验证码四则运算
  const [captcha, setCaptcha] = useState<string>('');

  // 显示验证码弹窗
  const [showCaptchaModal, setShowCaptchaModal] = useState<boolean>(false);

  // 验证码倒计时
  const [countDown, setCountDown] = useState<number>(0);

  // 确定按钮loading
  const [confirmLoading, setConfirmLoading] = useState<boolean>(false);

  // 验证码
  const getCaptcha = async () => {
    setLoading(true);
    const randomUuid = (Math.random() * 10000).toFixed(0);
    setUuid(randomUuid);
    const fp = await FingerprintJS.load();
    const result = await fp.get();
    console.log('Visitor ID:', result.visitorId);
    queryCaptcha({ uuid: randomUuid, machineNo: result.visitorId, loginType }).then((res: any) => {
      const { resultCode, resultObject } = res;
      if (resultCode === '0') {
        setCaptcha(`data:image/png;base64,${resultObject}`);
      }
      setLoading(false);
    });
  };

  // 获取验证码弹窗
  const onOpen = (bol: boolean = false) => {
    if (bol) {
      getCaptcha();
    } else {
      form.resetFields();
    }
    setShowCaptchaModal(bol);
  };

  // 验证码短信发送成功回调
  const captchaSuccess = () => {
    setCountDown(60);
    const timer = setInterval(() => {
      setCountDown((countDown) => {
        if (countDown === 0) {
          clearInterval(timer);
          return 0;
        }
        return countDown - 1;
      });
    }, 1000);
  };

  // 获取短信验证码
  const onFinish = () => {
    form.validateFields().then((values) => {
      setConfirmLoading(true);
      const params = {
        ...values,
        mobile: phone,
        uuid,
        loginType,
      };
      sendLoginVerifyCode(params).then((res) => {
        setConfirmLoading(false);
        const { resultCode } = res;
        if (resultCode === '0') {
          // 调用接口
          message.success('验证码短信发送成功，请注意查收！');
          onOpen();
          captchaSuccess();
        } else {
          getCaptcha();
        }
      });
    });
  };

  return (
    <Fragment>
      {countDown === 0 ? (
        <Button
          type="link"
          {...buttonProps}
          onClick={() => {
            onOpen(true);
          }}
          disabled={!phoneReg.test(phone)}
        >
          获取验证码
        </Button>
      ) : (
        <Button
          type="link"
          {...buttonProps}
          onClick={() => {
            onOpen(true);
          }}
          disabled
        >
          获取验证码({countDown})
        </Button>
      )}
      {showCaptchaModal && (
        <Modal
          className="captcha_modal"
          title="请输入计算结果"
          open
          destroyOnClose
          maskClosable={false}
          onOk={onFinish}
          confirmLoading={confirmLoading}
          onCancel={() => {
            onOpen();
          }}
          footer={null}
          centered
        >
          <Form form={form} name="captcha_form" className="captcha_form">
            <Form.Item
              className="captcha_wrap"
              name="code"
              rules={[{ required: true, message: '请输入计算结果' }]}
            >
              <Input
                className="captcha_input"
                prefix={<SafetyCertificateOutlined className="icon" />}
                placeholder="请输入"
                maxLength={5}
                addonAfter={
                  loading ?
                    <Spin spinning={loading} className="captcha_img" /> :
                    <img className="captcha_img" onClick={getCaptcha} src={captcha} alt="" />
                }
              />
            </Form.Item>
            <Divider />
            <Button
              style={{
                height: 44,
              }}
              type="primary"
              shape="round"
              block
              onClick={onFinish}
              loading={confirmLoading}
            >
              确定
            </Button>
          </Form>
        </Modal>
      )}
    </Fragment>
  );
};

export default CaptchaBtn;
