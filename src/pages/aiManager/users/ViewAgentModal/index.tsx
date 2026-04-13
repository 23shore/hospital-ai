// 查看用户已授权智能体列表
import React, { useEffect, useRef, useState } from 'react';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import RenderOptions from '@/pages/aiManager/components/RenderOptions';
import PureModal from '../../components/PureModal';
import { Button, message, Modal } from 'antd';
import PureTag from '../../components/PureTag';
import { getAgentPassApplyListByUserId, handleAgentInvalidate } from '@/services/AIManager';
import { findPageList, formatNumberToChineseUnits, timeFormat } from '@/utils/common';

export default function ViewAgentModal(props: { visible: boolean; data: any; onCancel: () => void }) {
  const { visible, data, onCancel } = props;
  const actionRef = useRef<ActionType>();

  const [userId, setUserId] = useState<string>();

  const handleInvalidate = async (id: string) => {
    Modal.confirm({
      title: '确认失效',
      okText: '失效',
      cancelText: '取消',
      onOk: async () => {
        const res = await handleAgentInvalidate({ id });
        const { resultCode } = res || {};
        if (resultCode === '0') {
          message.success('操作成功');
          actionRef.current?.reload();
        }
      },
    });
  };

  const columns: ProColumns[] = [
    {
      title: '智能体',
      dataIndex: 'agentName',
      key: 'agentName',
    },
    {
      title: '申请时间',
      dataIndex: 'applyTime',
      key: 'applyTime',
      width: 180,
      hideInSearch: true,
      render: (_: any, record: any) => {
        return record.applyTime ? timeFormat(record.applyTime) : '-';
      },
    },
    {
      title: 'token余量',
      dataIndex: 'tokens',
      key: 'tokens',
      width: 180,
      hideInSearch: true,
      render: (_: any, record: any) => {
        return formatNumberToChineseUnits(record.tokens, 0);
      },
    },
    {
      title: '有效日期',
      dataIndex: 'validEndTime',
      key: 'validEndTime',
      width: 180,
      hideInSearch: true,
      render: (_: any, record: any) => {
        return record.validEndTime ? timeFormat(record.validEndTime, 'date') : '-';
      },
    },
    {
      title: '状态',
      dataIndex: 'applyStatus',
      key: 'applyStatus',
      width: 80,
      valueType: 'select',
      fieldProps: {
        options: [
          {
            label: '全部',
            value: '',
          },
          {
            label: '使用中',
            value: '1',
          },
          {
            label: '已失效',
            value: '4',
          },
        ],
      },
      render: (_: any, record: any) => {
        return (
          <PureTag
            type={record.applyStatus === '1' ? 'success' : 'disabled'}
            text={record.applyStatus === '1' ? '使用中' : '已失效'}
          />
        );
      },
    },
    {
      title: '失效日期',
      dataIndex: 'delTime',
      key: 'delTime',
      width: 180,
      hideInSearch: true,
      render: (_: any, record: any) => {
        return record.delTime ? timeFormat(record.delTime, 'date') : '-';
      },
    },
    {
      title: '操作',
      width: 80,
      fixed: 'right',
      hideInSearch: true,
      render: (_: any, record: any) => {
        return record.applyStatus === '1' ? (
          <RenderOptions
            options={[
              <Button
                key="state"
                type="link"
                onClick={() => {
                  handleInvalidate(record.id);
                }}
              >
                失效
              </Button>,
            ]}
          />
        ) : (
          <></>
        );
      },
    },
  ];

  useEffect(() => {
    setUserId(data?.userId);
  }, [visible, data]);
  return (
    visible && (
      <PureModal width={1200} title="智能体查看" open={visible} footer={false} onCancel={onCancel}>
        <ProTable
          scroll={{ x: 'max-content' }}
          options={false}
          actionRef={actionRef}
          rowKey="id"
          search={{
            labelWidth: 'auto',
            defaultFormItemsNumber: 3,
            span: { xs: 6, sm: 6, md: 6, lg: 6, xl: 6, xxl: 6 },
          }}
          columns={columns}
          request={async (params: any) => {
            return findPageList(getAgentPassApplyListByUserId, {
              ...params,
              userId,
            });
          }}
          pagination={{ defaultPageSize: 10, showQuickJumper: true }}
        />
      </PureModal>
    )
  );
}
