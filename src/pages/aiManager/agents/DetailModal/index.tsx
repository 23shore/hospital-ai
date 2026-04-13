// 查看
import React from 'react';
import PureFormModal from '@/pages/aiManager/components/PureFormModal';
import { ProFormCheckbox, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import './index.less';

export default function Index({
  visible,
  rowData,
  onCancel,
}: {
  visible: boolean;
  rowData: any;
  onCancel: () => void;
}) {
  console.log(rowData);
  return (
    visible &&
    <PureFormModal
      open={visible}
      title="查看"
      initialValues={{
        ...(rowData || {}),
        accessType: rowData?.accessType?.split(','),
      }}
      isDetail
      width={600}
      submitter={false}
      onOpenChange={onCancel}
    >
      <ProFormText
        name="name"
        label="名称"
        readonly
        placeholder="请输入"
      />
      <ProFormSelect
        name="category"
        label="分类"
        readonly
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
        readonly
        placeholder="请清晰说明您的使用场景与需求，这将帮助管理员更快处理您的申请..."
        fieldProps={{
          autoSize: {
            minRows: 5,
          },
        }}
      />
      <ProFormCheckbox.Group
        name="accessType"
        label="接入方式"
        readonly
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
      {
        Boolean(rowData?.apiGuideUrl) &&
        <ProFormText
          name="apiGuideUrl"
          label="API接入指导"
          readonly
          placeholder="请输入API接入指导文档相关地址"
        />
      }
      {
        Boolean(rowData?.sdkGuideUrl) &&
        <ProFormText
          name="sdkGuideUrl"
          label="SDK接入指导"
          readonly
          placeholder="请输入SDK接入指导文档相关地址"
        />
      }
    </PureFormModal>
  );
}
