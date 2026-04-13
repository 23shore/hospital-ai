// 授权应用
import React, { useEffect, useRef, useState } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormInstance, ProFormText, ProFormSelect, ProFormCheckbox } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import { debounce } from '@/utils/common';
import { selectAgentShortenInfo, queryAuthAgentDetail, authAgent } from '@/services/AIManager';

export default function AuthAgentModal({
  visible,
  data,
  onSuccess,
  onCancel,
}: {
  visible: boolean;
  data: any;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const formRef = useRef<ProFormInstance>();

  // 智能体下拉
  const [optionList, setOptionList] = useState<any[]>([]);

  const [btnLoading, setBtnLoading] = useState<boolean>(false);

  useEffect(() => {
    if (visible) {
      getAgentShortenInfo();
      getDetail(data.userId);
    }
  }, [visible, data]);

  // 获取授权应用详情
  const getDetail = async (userId: string) => {
    const res = await queryAuthAgentDetail({
      id: userId,
    });
    const { resultCode, resultObject } = res || {};
    if (resultCode === '0') {
      formRef?.current?.setFieldsValue(resultObject);
    }
  };

  // 查询上架智能体ID和名称
  const getAgentShortenInfo = async () => {
    const res = await selectAgentShortenInfo();
    const { resultCode, resultObject } = res || {};
    if (resultCode === '0') {
      const _optionList = resultObject?.map((item: any) => ({ label: item.name, value: item.agentId }));
      setOptionList(_optionList);
    }
  };

  const handleAdd = debounce(async () => {
    const values = await formRef.current?.validateFields();
    values.userId = data.userId;
    values.accessType = values.accessType?.join(',');
    setBtnLoading(true);
    const res = await authAgent(values);
    setBtnLoading(false);
    const { resultCode } = res || {};
    if (resultCode === '0') {
      message.success('授权成功');
      onSuccess();
    }
  });

  return (
    visible && (
      <PureFormModal
        open={visible}
        title="授权应用"
        width={600}
        formRef={formRef}
        submitter={{
          render: () => [
            <Button key={2} onClick={onCancel}>
              取消
            </Button>,
            <Button loading={btnLoading} key={1} type="primary" htmlType="submit" onClick={handleAdd}>
              确认
            </Button>,
          ],
        }}
        onOpenChange={onCancel}
      >
        <ProFormText label="用户名" name="userName" placeholder="请输入" readonly />
        <ProFormText label="手机号" name="phone" placeholder="请输入" readonly />
        <ProFormText
          label="APPID"
          name="appId"
          placeholder="有显示不可编辑，无需手工输入"
          rules={[
            {
              required: true,
              message: '有显示不可编辑，无需手工输入',
            },
          ]}
          disabled
        />
        <ProFormText
          label="APIKey"
          name="appKey"
          placeholder="有显示不可编辑，无需手工输入"
          rules={[
            {
              required: true,
              message: '有显示不可编辑，无需手工输入',
            },
          ]}
          disabled
        />
        <ProFormCheckbox.Group
          label="申请接入方式"
          name="accessType"
          options={[
            { label: 'API', value: '1' },
            { label: 'SDK', value: '2' },
          ]}
          rules={[
            {
              required: true,
              message: '请选择申请接入方式',
            },
          ]}
        />
        <ProFormSelect
          label="智能体"
          name="agentIds"
          placeholder="多选"
          mode="multiple"
          rules={[{ required: true, message: '请选择智能体，多选' }]}
          options={optionList}
        />
      </PureFormModal>
    )
  );
}
