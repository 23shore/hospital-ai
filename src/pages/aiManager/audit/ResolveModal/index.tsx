// 审核通过
import React, { useEffect, useRef, useState } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormInstance, ProFormSelect, ProFormText } from '@ant-design/pro-components';
import { auditApply, getCurrentUserAppKey } from '@/services/AIManager';
import './index.less';
import { message } from 'antd';

export default function Index({
  visible,
  rowData,
  onOk,
  onCancel,
}: {
  visible: boolean;
  rowData: any;
  onOk: () => void;
  onCancel: () => void;
}) {
  const formRef = useRef<ProFormInstance>();

  const [userAppKey, setUserAppKey] = useState<any>({});

  useEffect(() => {
    if (visible) {
      getDetail();
    }
  }, [visible]);

  const getDetail = async () => {
    const res = await getCurrentUserAppKey({
      applyId: rowData?.id,
    });
    if (res.resultCode === '0') {
      formRef.current?.setFieldsValue({
        appId: res?.resultObject?.apiKeyId,
        appKey: res?.resultObject?.appKey,
      });
      setUserAppKey(res.resultObject || {});
    }
  };

  const onSubmit = async (values: any) => {
    const params = {
      applyId: rowData?.id,
      applyStatus: 1, // 1-已批准，2-已拒绝
      ...values,
    };
    delete params.agentName;
    delete params.sdkGuideUrl;
    delete params.apiGuideUrl;
    delete params.accessType;
    const res = await auditApply(params);
    if (res.resultCode === '0') {
      message.success('审批成功');
      onOk();
    }
  };

  return (
    visible &&
    <PureFormModal
      open={visible}
      title="审核通过"
      formRef={formRef}
      initialValues={{
        ...(rowData || {}),
        tokens: 500,
        tokensUnit: 1,
        valid: 30,
        validUnit: 1,
        accessType: rowData?.accessType?.replace('/', ','),
        appId: userAppKey?.apiKeyId,
        appKey: userAppKey?.appKey,
      }}
      width={600}
      onFinish={onSubmit}
      onOpenChange={onCancel}
      className="resolve-modal"
    >
      <ProFormText
        name="agentName"
        label="申请智能体"
        readonly
      />
      <ProFormText
        name="tokens"
        label="tokens"
        placeholder="请输入"
        rules={[{ required: true, message: '请输入tokens' }]}
        className="with-unit"
        addonAfter={
          <ProFormSelect
            noStyle
            name="tokensUnit"
            rules={[{ required: true, message: '请选择单位' }]}
            options={[
              { label: '万', value: 1 },
              { label: '亿', value: 2 },
            ]}
          />
        }
      />
      <ProFormText
        name="valid"
        label="有效期"
        placeholder="默认30天，可手工输入单位"
        rules={[{ required: true, message: '请输入有效期' }]}
        className="with-unit"
        addonAfter={
          <ProFormSelect
            noStyle
            name="validUnit"
            rules={[{ required: true, message: '请选择单位' }]}
            options={[
              // 天/月/季度/年
              { label: '天', value: 1 },
              { label: '月', value: 2 },
              { label: '季度', value: 3 },
              { label: '年', value: 4 },
            ]}
          />
        }
      />
      <ProFormText
        name="accessType"
        label="接入方式"
        readonly
      />
      <ProFormText
        name="appId"
        label="APPID"
        disabled
        placeholder="自动获取"
        rules={[{ required: true, message: 'APPID不能为空' }]}
      />
      <ProFormText
        name="appKey"
        label="apiKey"
        disabled
        placeholder="请输入"
        rules={[{ required: true, message: 'apiKey不能为空' }]}
      />
      <ProFormText
        name="apiGuideUrl"
        label="API接入指导"
        readonly
      />
      <ProFormText
        name="sdkGuideUrl"
        label="SDK接入指导"
        readonly
      />
    </PureFormModal>
  );
}
