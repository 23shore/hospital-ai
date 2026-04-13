// 登录
import React, { useEffect, useState } from 'react';
import { CloseCircleOutlined } from '@ant-design/icons';
import { Form, Input, Button, Checkbox, message } from 'antd';
import CaptchaBtn from '../Captcha';
import { potentialLogin, queryPotential } from '@/services/siteFormh';
import './index.less';

export default function Index({
  visible,
  onClose,
  onLoginSuccess,
}: {
  visible: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}) {
  const OSS_URL = process.env.STATIC_URL;
  // 计算缩放比例
  const [scale, setScale] = useState(1);

  const [form] = Form.useForm();

  const [phone, setPhone] = useState('');
  const [isRead, setIsRead] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);

  useEffect(() => {
    const calculateScale = () => {
      const baseWidth = 1250;
      const baseHeight = 740;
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

  const handleSubmit = (values: any) => {
    if (!isRead) {
      message.info('请先阅读并同意平台服务协议和平台隐私政策');
      return;
    }
    setBtnLoading(true);
    const params = {
      ...values,
    };

    potentialLogin(params).then((res: any) => {
      const { resultCode, resultObject } = res;
      if (resultCode === '0') {
        localStorage.setItem('siteFormh', JSON.stringify(resultObject));
        onClose();
        onLoginSuccess();
      }
      setBtnLoading(false);
    });
  };

  const handleCheck = (e: any) => {
    setIsRead(e.target.checked);
  };

  // 手机号正则：11位，排除虚拟运营商号段（170/171等）
  const phoneReg = /^1(3[0-9]|4[01456879]|5[0-35-9]|6[2567]|7[0-8]|8[0-9]|9[0-35-9])\d{8}$/;

  // 监听phone
  useEffect(() => {
    if (phoneReg.test(phone)) {
      queryPotential({ phone }).then((res: any) => {
        if (res.resultCode === '0') {
          form.setFieldsValue({
            orgName: res.resultObject.orgName ? res.resultObject.orgName : '',
          });
        }
      });
    }
  }, [phone]);

  return (
    <div
      className={'login-modal'}
      style={{ display: visible ? 'block' : 'none' }}
    >
      <div
        className="main-login-box"
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <div
          className="close-icon"
          onClick={onClose}
        >
          <CloseCircleOutlined />
        </div>

        <div className="left-form-wrap">
          <div className="left-title">登录</div>
          <Form
            form={form}
            onFinish={handleSubmit}
            layout="vertical"
          >
            <Form.Item
              label="手机号"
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
            <Form.Item
              label="验证码"
              name="code"
              rules={[{ required: true, message: '请输入验证码' }]}
            >
              <Input
                className="input"
                placeholder="请输入验证码"
                addonAfter={<CaptchaBtn phone={phone} />}
              />
            </Form.Item>
            <Form.Item
              label="单位/学校机构"
              name="orgName"
            >
              <Input
                className="input"
                placeholder="请输入单位/学校机构"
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
              登录/注册
            </Button>
          </Form>
          <div className="agreement-wrap">
            <Checkbox
              checked={isRead}
              onChange={handleCheck}
            >
              <span className="read-text">已阅读并同意</span>
            </Checkbox>
            <span
              className="highlight"
              onClick={() => {
                window.open(`${OSS_URL}/pdf1.pdf`);
              }}
            >
              《平台服务协议》
            </span>
            <span className="read-text">和</span>
            <span
              className="highlight"
              onClick={() => {
                window.open(`${OSS_URL}/pdf2.pdf`);
              }}
            >
              《平台隐私政策》
            </span>
          </div>
        </div>
        <div
          className="right-img-wrap"
          style={{ backgroundImage: `url(${OSS_URL}/login.png)` }}
        >
          <div className="right-name">
            <span>智慧</span>
            <span className="red-text">中医药</span>
            <span>服务平台</span>
          </div>
          <div className="right-sub-name">精研岐黄道，智汇云平台；铸就杏林翘楚，成就国医典范。</div>
        </div>
      </div>
    </div>
  );
}
