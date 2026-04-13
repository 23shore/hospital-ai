import './index.less';
import { Button, Divider, Form, Input, Modal, message } from 'antd';
import React, { Fragment, useEffect, useState } from 'react';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import { queryCaptcha, sendLoginVerifyCode } from '@/services/login';
import { phoneReg } from '@/utils/regular';

const CaptchaBtn = (props: {
  // 手机号
  phone: string;
}) => {
  const { phone } = props;

  const [form] = Form.useForm();

  const [uuid, setUuid] = useState<string>('');

  // 图形验证码四则运算
  const [captcha, setCaptcha] = useState<string>('');

  // 显示验证码弹窗
  const [showCaptchaModal, setShowCaptchaModal] = useState<boolean>(false);

  // 验证码倒计时
  const [countDown, setCountDown] = useState<number>(0);

  // 确定按钮loading
  const [confirmLoading, setConfirmLoading] = useState<boolean>(false);

  // 验证码
  const getCaptcha = () => {
    const randomUuid = (Math.random() * 10000).toFixed(0);
    setUuid(randomUuid);
    queryCaptcha({ uuid: randomUuid }).then((res: any) => {
      const { resultCode, resultObject, resultMsg } = res;
      if (resultCode === '0') {
        setCaptcha(`data:image/png;base64,${resultObject}`);
      } else {
        message.error(resultMsg);
      }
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
      };
      sendLoginVerifyCode(params).then((res) => {
        setConfirmLoading(false);
        const { resultCode, resultMsg } = res;
        if (resultCode === '0') {
          // 调用接口
          message.success('验证码短信发送成功，请注意查收！');
          onOpen();
          captchaSuccess();
        } else {
          getCaptcha();
          message.error(resultMsg);
        }
      });
    });
  };


  const [scale, setScale] = useState(1);

  useEffect(() => {
    const calculateScale = () => {
      const baseWidth = 520;
      const baseHeight = 240;
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;

      // 计算基于宽度和高度的缩放比例，取较小值以保持长宽比
      const scaleX = (screenWidth * 0.7) / baseWidth; // 留10%边距
      const scaleY = (screenHeight * 0.7) / baseHeight; // 留10%边距
      const finalScale = Math.min(scaleX, scaleY, 1); // 最大不超过1
      setScale(finalScale);
    };

    // 初始计算
    calculateScale();

    // 监听窗口大小变化
    window.addEventListener('resize', calculateScale);

    return () => {
      window.removeEventListener('resize', calculateScale);
    };
  }, []);

  return (
    <Fragment>
      {countDown === 0 ? (
        <Button
          type="link"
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
          style={{ transform: `scale(${scale})` }}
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
                  <img className="captcha_img" src={captcha} alt="" onClick={getCaptcha} />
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
              onClick={() => {
                onFinish();
              }}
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
