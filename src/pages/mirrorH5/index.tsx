/* eslint-disable */
import './index.less';
import recordIcon from '@/assets/image/mirrorH5/corporeity-icon.png';
import arrowDownImage from '@/assets/image/mirrorH5/arrow-down.png';
import React, { useEffect, useState } from 'react';
import { history, useSearchParams } from 'umi';
import { Button, message } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import { getUserInfoByCode } from '@/services/mirrorH5';
import request from 'umi-request';
import vConsoleManager from '@/utils/vconsole';

export default function MirrorHome() {
  const [searchParams] = useSearchParams();
  const code = searchParams.get('code') || ''; // 微信授权code
  const [personId, setPersonId] = useState<string>(''); // 测试用-1978709493490798593

  const getLoginInfo = async () => {
    if (localStorage.getItem('personCache')) {
      const personCache = localStorage.getItem('personCache')?.split('&');
      const cacheTime = personCache?.[1] || '';
      if (Date.now() - Number(cacheTime) < 1000 * 60 * 5) {
        const personId = personCache?.[0] || '';
        // 缓存5分钟内有效
        setPersonId(personId);
        return;
      }
    }
    if (!code) {
      message.error('未获取微信授权Code，请联系管理员处理');
      return;
    }
    const res = await getUserInfoByCode({
      code,
    });
    const { resultCode, resultObject } = res;
    if (resultCode === '0') {
      const personId = resultObject?.loginUserInfo?.personId || '';
      localStorage.setItem('personCache', `${personId}&${Date.now()}`);
      setPersonId(personId);
    }
  };

  useEffect(() => {
    // 初始化 VConsole，强制显示用于调试
    vConsoleManager.init(true);

    document.title = '体质辨识';
    getLoginInfo();
    const initWeChatConfig = async () => {
      if (typeof window === 'undefined' || typeof window.wx === 'undefined') {
        return;
      }
      try {
        const urlToSign = window.location.href.split('#')[0];
        console.error('urlToSign:', urlToSign);
        const resp = await request.post('/app/wechat/getWxSignature', {
          data: { url: urlToSign },
        });
        const { resultObject } = resp || {};
        const { appid, timestamp, noncestr, signature } = resultObject || {};
        if (!timestamp || !noncestr || !signature) {
          console.error('wx signature response invalid:', resp);
          return;
        }
        window.wx.config({
          debug: false,
          appId: appid,
          timestamp,
          nonceStr: noncestr,
          signature,
          jsApiList: ['chooseImage', 'getLocalImgData'],
        });

        window.wx.ready(() => {
          // 可在此进行预加载或能力检测
          window.wx.checkJsApi({
            jsApiList: ['chooseImage', 'getLocalImgData'],
            success: (res: any) => {
              console.log('checkJsApi success:', res);
            },
            fail: (err: any) => {
              console.error('checkJsApi fail:', err);
            },
          });
        });

        window.wx.error((err: any) => {
          console.error('wx.config error:', err);
        });
      } catch (e) {
        console.error('initWeChatConfig failed:', e);
      }
    };
    initWeChatConfig();
  }, []);

  return (
    <div className="mirrorHomeContainer">
      <div className="header">
        <SettingOutlined
          className="gearIcon"
          style={{ fontSize: 20, cursor: 'pointer' }}
          onClick={() => history.push('/mirrorH5/color-palette')}
          title="设置"
        />
      </div>
      <div className="content">
        <div className="contentHeader">
          <div className="contentHeaderLeft">
            <div className="contentHeaderLeftBar" />
            体质说明
          </div>
          <div
            className="contentHeaderRight recordList"
            onClick={() => history.push(`/mirrorH5/detectionRecord?personId=${personId}`)}
          >
            <img src={recordIcon} alt="recordIcon" />
            检测记录
          </div>
        </div>
        <div className="contentBody">
          <div className="contentBodyLeft">
            <div className="scanBar" />
          </div>
          <div className="contentBodyRight">
            <div className="stepCard">
              <div className="stepCardTitle">测体质</div>
              <div className="stepCardContent">了解个人的中医体质</div>
            </div>
            <img src={arrowDownImage} alt="arrow" />
            <div className="stepCard">
              <div className="stepCardTitle">养生建议</div>
              <div className="stepCardContent">根据体质输出建议</div>
            </div>
            <img src={arrowDownImage} alt="arrow" />
            <div className="stepCard">
              <div className="stepCardTitle">体质调理</div>
              <div className="stepCardContent">改善体质偏颇失衡</div>
            </div>
          </div>
        </div>
      </div>
      <div className="footer">
        <Button
          disabled={!personId}
          type="primary"
          onClick={() => {
            history.push(`/mirrorH5/test?personId=${personId}`);
          }}
        >
          开始检测
        </Button>
      </div>
    </div>
  );
}