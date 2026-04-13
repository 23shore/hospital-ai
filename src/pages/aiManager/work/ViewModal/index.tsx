// 智能体申请详情
import './index.less';

import React, { useEffect, useRef, useState } from 'react';
import { ProForm, ProFormCheckbox, ProFormDatePicker, ProFormInstance } from '@ant-design/pro-components';
import PureModal from '../../components/PureModal';
import { getAgentApplyInfo } from '@/services/AIManager';
import { Spin, Typography } from 'antd';
import { CopyOutlined } from '@ant-design/icons';
import { formatNumberToChineseUnits, formatUrl } from '@/utils/common';

const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
};

export default function ViewModal(props: { visible: boolean; data: any; onCancel: () => void }) {
  const { visible, data, onCancel } = props;
  const formRef = useRef<ProFormInstance>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [info, setInfo] = useState<any>({});

  const getDetail = async () => {
    setLoading(true);
    const res = await getAgentApplyInfo({ id: data.id });
    setLoading(false);
    const { resultCode, resultObject } = res || {};
    if (resultCode === '0') {
      formRef.current?.setFieldsValue({
        ...resultObject,
        accessType: resultObject.accessType?.split(',') || [],
      });
      setInfo(resultObject);
    }
  };

  useEffect(() => {
    if (data?.id) {
      getDetail();
    }
  }, [visible]);
  return (
    visible && (
      <PureModal
        className="work-view-modal-wrap"
        width={600}
        title="接入信息"
        open={visible}
        footer={false}
        onCancel={onCancel}
        isDetail
      >
        <Spin spinning={loading}>
          <ProForm formRef={formRef} {...formLayout} layout="horizontal" submitter={false}>
            <ProFormCheckbox.Group
              label="接入方式"
              name="accessType"
              options={[
                { label: 'API', value: '1' },
                { label: 'SDK', value: '2' },
              ]}
              disabled
            />
            <ProForm.Item label="APPID" name="appId">
              <div className="app-info-wrap">
                <span>{info.appId || '-'}</span>
                {info.appId && (
                  <Typography.Text
                    copyable={{
                      text: info.appId || '',
                      icon: (
                        <div className="app-info-copy">
                          <CopyOutlined style={{ color: '#4684ff' }} />
                          <span>复制</span>
                        </div>
                      ),
                    }}
                  />
                )}
              </div>
            </ProForm.Item>
            <ProForm.Item label="apiKey" name="appKey">
              <div className="app-info-wrap">
                <span>{info.appKey || '-'}</span>
                {info.appKey && (
                  <Typography.Text
                    copyable={{
                      text: info.appKey || '',
                      icon: (
                        <div className="app-info-copy">
                          <CopyOutlined style={{ color: '#4684ff' }} />
                          <span>复制</span>
                        </div>
                      ),
                    }}
                  />
                )}
              </div>
              <div className="app-info-tips">
                {info.appKey && <span>请将APPKey妥善保管，不要分享给他人或在客户端代码中暴露</span>}
              </div>
            </ProForm.Item>
            <ProForm.Item label="开通tokens" name="tokens">
              {info.tokens ? formatNumberToChineseUnits(info.tokens, 0) : '-'}
            </ProForm.Item>
            <ProFormDatePicker
              fieldProps={{
                format: 'YYYY-MM-DD',
              }}
              label="有效期至"
              name="validEndTime"
              readonly
            />
            <ProForm.Item label="API接入指导" name="apiGuideUrl">
              <a
                href={info.apiGuideUrl ? formatUrl(info.apiGuideUrl) : 'https://lcdp-test.aidjyun.com'}
                target="_blank"
                rel="noreferrer"
              >
                API接入指导文档相关地址，点击可直接访问
              </a>
            </ProForm.Item>
            <ProForm.Item label="SDK接入指导" name="sdkGuideUrl">
              <a
                href={info.sdkGuideUrl ? formatUrl(info.sdkGuideUrl) : 'https://lcdp-test.aidjyun.com'}
                target="_blank"
                rel="noreferrer"
              >
                SDK接入指导文档相关地址，点击可直接访问
              </a>
            </ProForm.Item>
          </ProForm>
        </Spin>
      </PureModal>
    )
  );
}
