import './index.less';

// 资源
import qrCodeWeiBo from '@/assets/image/AIChat/qrCodeWeiBo.png';
import qrCodeWeiXin from '@/assets/image/AIChat/qrCodeWeiXin.png';
import usLogo from '@/assets/image/AIChat/usLogo.png';

import { Layout } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import React from 'react';

export default function ContactUs(props: {
  // 是否收起
  collapsed: boolean;
  // 关闭
  onClose: () => void;
}) {
  const { collapsed, onClose } = props;

  const addressList = [
    {
      name: '仙林校区',
      address: '江苏省南京市栖霞区仙林大道138号。',
      code: '210023',
    },
    {
      name: '汉中门校区',
      address: '江苏省南京市汉中路282号。',
      code: '210029',
    },
    {
      name: '泰州校区',
      address: '江苏省泰州市医药高新技术产业开发区匡时路6号。',
      code: '225300',
    },
  ];

  return (
    <Layout.Sider
      className="sider"
      collapsed={collapsed}
      collapsedWidth={0}
      width={315}
    >
      <div className="sider-header">
        <div className="title">联系我们</div>
        <CloseOutlined
          onClick={() => {
            onClose();
          }}
        />
      </div>
      <div className="contact-us">
        <div className="contact-us-info">
          {addressList.map((item: any, index: number) => {
            return (
              <div className="contact-us-item" key={`contact-us-item-${index}`}>
                <div className="row name">{item.name}：</div>
                <div className="row">{item.address}</div>
                <div className="row">邮编：{item.code}</div>
              </div>
            );
          })}
        </div>
        <div className="img-group">
          <div className="qr-code-wrap">
            <img className="qr-code" src={qrCodeWeiBo} alt="" />
            <div className="name">官方微博</div>
          </div>
          <div className="qr-code-wrap">
            <img className="qr-code" src={qrCodeWeiXin} alt="" />
            <div className="name">官方微信</div>
          </div>
        </div>

        <div className="logo-wrap">
          <img className="logo" src={usLogo} alt="" />
        </div>
      </div>
    </Layout.Sider>
  );
}
