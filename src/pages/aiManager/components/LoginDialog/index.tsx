// 登录窗口
import React, { Fragment, useEffect, useState } from 'react';
import { getThemeImg } from '@/pages/aiChat/theme';
import { Divider, Form, Modal, Tabs } from 'antd';
import { ProForm, ProFormText } from '@ant-design/pro-components';
import { phoneReg } from '@/utils/regular';
import { loginByAgent } from '@/services/AIManager';
import { setAuthority } from '@/utils/authorityAiManager';
import { handlePwdEncrypt, initLoginRules } from '@/utils/common';
import './index.less';


import CaptchaCode from './CaptchaCode';
import FormModal from './FormModal';

export default function LoginDialog(props: { onClose: () => void }) {
  const { onClose } = props;

  const themeImg = getThemeImg();

  const [form] = Form.useForm();

  // 当前输入的手机号
  const [mobile, setMobile] = useState<string>('');

  // btnLoading
  const [btnLoading, setBtnLoading] = useState<boolean>(false);

  const [visible, setVisible] = useState<boolean>(false);

  const [activeKey, setActiveKey] = useState<string>('loginName');

  useEffect(() => {
    initLoginRules();
  }, []);

  // 提交登录
  const handleSubmit = (values: any) => {
    setBtnLoading(true);
    const params: any = {};
    if (activeKey === 'loginName') {
      params.loginName = values.loginName;
      if (values.password) {
        params.password = handlePwdEncrypt(values.password);
      }
    } else {
      params.mobile = values.mobile;
      params.code = values.code;
    }
    loginByAgent(params).then((res: any) => {
      const { resultCode, resultObject } = res;
      if (resultCode === '0') {
        setAuthority(resultObject);
        location.href = location.pathname;
      }
      setBtnLoading(false);
    });
  };

  const onCreateAccout = () => {
    setVisible(true);
  };

  return (
    <Modal
      className="login-dialog-modal"
      open
      closable={false}
      maskClosable={false}
      footer={null}
      onCancel={onClose}
      centered
      width={912}
    >
      <div className="login-dialog-wrap">
        <div className="img-wrap">
          <img src={themeImg.login} alt="" />
        </div>
        <div className="content">
          <div className="login-title">欢迎回来</div>
          <div className="login-desc">登录您的账号，探索智能体能力</div>

          <ProForm
            form={form}
            onFinish={handleSubmit}
            loading={btnLoading}
            submitter={{
              resetButtonProps: { style: { display: 'none' } },
              submitButtonProps: { style: { width: '100%', height: '44px' } },
            }}
          >
            {/* 账号密码登录、手机验证码登录 */}
            <Tabs
              activeKey={activeKey}
              onChange={(activeKey) => setActiveKey(activeKey)}
              items={[
                {
                  key: 'loginName',
                  label: '账号密码登录',
                  forceRender: true,
                  children: (
                    <Fragment>
                      <ProFormText
                        name="loginName"
                        rules={[
                          { required: activeKey === 'loginName', message: '请输入手机号' },
                        ]}
                        className="input"
                        placeholder="请输入手机号"
                        fieldProps={{
                          onChange: (e) => {
                            setMobile(e.target.value);
                          },
                        }}
                      />
                      <ProFormText.Password
                        name="password"
                        rules={[
                          { required: activeKey === 'loginName', message: '请输入密码' },
                          // {
                          //   pattern: passwordRegNew,
                          //   message: '长度需为8-32位，必须含大写字母、小写字母和数字',
                          // },
                        ]}
                        className="input"
                        placeholder="密码须为8-32位，含大、小写字母和数字"
                      />
                    </Fragment>
                  ),
                },
                {
                  key: 'mobile',
                  label: '手机验证码登录',
                  forceRender: true,
                  children: (
                    <Fragment>
                      <ProFormText
                        name="mobile"
                        rules={[
                          { required: activeKey === 'mobile', message: '请输入手机号' },
                          {
                            pattern: phoneReg,
                            message: '请输入正确的手机号',
                          },
                        ]}
                        className="input"
                        placeholder="请输入手机号"
                        fieldProps={{
                          onChange: (e) => {
                            setMobile(e.target.value);
                          },
                        }}
                      />
                      <ProFormText
                        name="code"
                        rules={[{ required: activeKey === 'mobile', message: '请输入验证码' }]}
                        className="input"
                        placeholder="请输入验证码"
                        addonAfter={
                          <div className="addonAfter">
                            <Divider
                              type="vertical"
                            />
                            <CaptchaCode
                              loginType="login"
                              phone={mobile}
                            />
                          </div>
                        }
                      />
                    </Fragment>
                  ),
                },

              ]}
            />
          </ProForm>

          <div className="other-link">
            还没有账号？<span className="highlight" onClick={onCreateAccout}>立即注册</span>
          </div>
        </div>
      </div>

      {/* 创建账号 */}
      <FormModal
        visible={visible}
        onCancel={() => setVisible(false)}
      />
    </Modal>
  );
}
