// 编辑
import React, { Fragment } from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormCheckbox, ProFormDependency, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { editAgent } from '@/services/AIManager';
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
  const onSubmit = async (values: any) => {
    const res: any = await editAgent({ id: rowData.id, ...values, accessType: values.accessType.join() });
    if (res.resultCode === '0') {
      message.success('编辑成功');
      onOk();
    }
  };

  return (
    visible &&
    <PureFormModal
      open={visible}
      title="编辑"
      initialValues={{
        ...(rowData || {}),
        accessType: rowData?.accessType?.split(','),
      }}
      width={600}
      onFinish={onSubmit}
      onOpenChange={onCancel}
    >
      <ProFormText
        name="name"
        label="名称"
        rules={[{ required: true, message: '请输入名称' }]}
        placeholder="请输入名称"
      />
      <ProFormSelect
        name="category"
        label="分类"
        rules={[{ required: true, message: '请选择分类' }]}
        options={[
          // 1-医疗诊断，2-治疗管理，3-病历管理，4-健康咨询
          {
            value: 1,
            label: '医疗诊断',
          },
          {
            value: 2,
            label: '治疗管理',
          },
          {
            value: 3,
            label: '病历管理',
          },
          {
            value: 4,
            label: '健康咨询',
          },
        ]}
      />
      <ProFormTextArea
        name="description"
        label="描述"
        rules={[{ required: true, message: '请输入描述' }]}
        placeholder="请清晰说明您的使用场景与需求，这将帮助管理员更快处理您的申请..."
        fieldProps={{
          autoSize: {
            minRows: 5,
            maxRows: 10,
          },
        }}
      />
      <ProFormCheckbox.Group
        name="accessType"
        label="接入方式"
        options={[
          // 1:API 2: SDK 1,2: API,SDK
          {
            value: '1',
            label: 'API',
          }, {
            value: '2',
            label: 'SDK',
          },
        ]}
      />
      <ProFormDependency name={['accessType']}>
        {({ accessType }) => {
          return (
            <Fragment>
              <ProFormText
                name="apiGuideUrl"
                label="API接入指导"
                rules={[{ required: accessType?.includes('API'), message: '请输入API接入指导文档相关地址' }]}
                placeholder="请输入API接入指导文档相关地址"
              />
              <ProFormText
                name="sdkGuideUrl"
                label="SDK接入指导"
                rules={[{ required: accessType?.includes('SDK'), message: '请输入SDK接入指导文档相关地址' }]}
                placeholder="请输入SDK接入指导文档相关地址"
              />
            </Fragment>
          );
        }}
      </ProFormDependency>
    </PureFormModal>
  );
}
