// 宣传门户-注册&登录
import React, { useEffect, useState } from 'react';
import { Button, Form, Input } from 'antd';
import { CloseCircleOutlined } from '@ant-design/icons';
import './index.less';

import login from '@/assets/image/site/login.png';
import numcode from '@/assets/image/site/numcode.jpg';

export default function Index({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [form] = Form.useForm();

  const [windowWidth, setWindowWidth] = useState<number>(window.innerWidth);
  const [tabIndex, setTabIndex] = useState<number>(0);

  const [loading1] = useState<boolean>(false);
  const [loading2] = useState<boolean>(false);

  useEffect(() => {
    window.addEventListener('resize', () => {
      setWindowWidth(window.innerWidth);
    });
    return () => {
      window.removeEventListener('resize', () => {});
    };
  }, []);

  const handleSubmit = (values: any) => {
    console.log(values);
  };

  // 此处自定义弹窗，因为后期可能或改成页面
  return (
    <div
      className={`siteFomrModal ${visible ? 'show' : 'hide'}`}
      onClick={() => (windowWidth < 1100 ? onClose() : null)}
    >
      <div
        className={`main ${windowWidth < 1100 ? 'miniMain' : ''}`}
        style={{ transform: windowWidth < 1100 ? 'scale(0.6)' : 'scale(0.8)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="close"
          onClick={onClose}
        >
          <CloseCircleOutlined />
        </div>
        <div className="left">
          <div className="tabs">
            <div
              className={`tab ${tabIndex === 0 ? 'active' : ''}`}
              onClick={() => setTabIndex(0)}
            >
              登录
            </div>
            <div
              className={`tab ${tabIndex === 1 ? 'active' : ''}`}
              onClick={() => setTabIndex(1)}
            >
              注册
            </div>
            <div className={`activeLine activeLine_${tabIndex}`} />
          </div>
          <Form
            form={form}
            onFinish={handleSubmit}
            layout="vertical"
          >
            {tabIndex === 0 && (
              <React.Fragment>
                <Form.Item
                  label="手机号"
                  name="phone"
                  rules={[{ required: true, message: '请输入手机号' }]}
                >
                  <Input placeholder="请输入手机号" />
                </Form.Item>
                <Form.Item
                  label="验证码"
                  name="phone"
                  rules={[{ required: true, message: '请输入验证码' }]}
                >
                  <Input
                    className="minInput"
                    placeholder="请输入验证码"
                  />
                  <img
                    alt=""
                    className="numcode"
                    src={numcode}
                  />
                </Form.Item>
                <Button
                  className="submitBtn"
                  type="primary"
                  block
                  htmlType="submit"
                  loading={loading2}
                >
                  登录
                </Button>
              </React.Fragment>
            )}
            {tabIndex === 1 && (
              <React.Fragment>
                <Form.Item
                  label="姓名"
                  name="name"
                  rules={[{ required: true, message: '请输入姓名' }]}
                >
                  <Input placeholder="请输入姓名" />
                </Form.Item>
                <Form.Item
                  label="单位名称"
                  name="phone"
                  rules={[{ required: true, message: '请输入单位名称' }]}
                >
                  <Input placeholder="请输入单位名称" />
                </Form.Item>
                <Form.Item
                  label="手机号"
                  name="phone"
                  rules={[{ required: true, message: '请输入手机号' }]}
                >
                  <Input placeholder="请输入手机号" />
                </Form.Item>
                <Form.Item
                  label="验证码"
                  name="phone"
                  rules={[{ required: true, message: '请输入验证码' }]}
                >
                  <Input
                    placeholder="请输入验证码"
                    className="minInput"
                  />
                  <img
                    alt=""
                    className="numcode"
                    src={numcode}
                  />
                </Form.Item>
                <Button
                  className="submitBtn"
                  type="primary"
                  block
                  htmlType="submit"
                  loading={loading1}
                >
                  提交
                </Button>
              </React.Fragment>
            )}
          </Form>
        </div>
        <div
          style={{ display: windowWidth < 1100 ? 'none' : 'block' }}
          className="right"
        >
          <img
            alt=""
            src={login}
          />
        </div>
      </div>
    </div>
  );
}
