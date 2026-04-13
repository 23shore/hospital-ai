// AI管理-申请审核
import React, { Fragment, useRef, useState } from 'react';
import './index.less';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button } from 'antd';
import RenderOptions from '@/pages/aiManager/components/RenderOptions';
import HandleModal from './HandleModal';
import PureTag from '../components/PureTag';
import { findPageList } from '@/utils/common';
import { searchApplyDetail } from '@/services/AIManager';

export default function Index() {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns[] = [
    {
      title: '申请人',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '智能体',
      dataIndex: 'agentName',
      key: 'agentName',
    },
    // {
    //   title: 'APPID',
    //   dataIndex: 'appId',
    //   key: 'appId',
    // },
    {
      title: '申请理由',
      dataIndex: 'applyReason',
      key: 'applyReason',
      width: 400,
      ellipsis: true,
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'applyStatus',
      key: 'applyStatus',
      width: 120,
      valueType: 'select',
      initialValue: 0,
      fieldProps: {
        options: [
          {
            label: '全部',
            value: '',
          },
          {
            label: '待审核',
            value: 0,
          },
          {
            label: '已批准',
            value: 1,
          },
          {
            label: '已拒绝',
            value: 2,
          },
          {
            label: '已取消',
            value: 3,
          },
          {
            label: '已过期',
            value: 4,
          },
        ],
      },
      render: (_: any, record: any) => {
        // applyStatus 申请状态：0-待审核，1-已批准，2-已拒绝，3-已取消，4-已过期
        if (record.applyStatus === 0) {
          return <PureTag type="success" text="待审核" />;
        }
        if (record.applyStatus === 1) {
          return <PureTag type="primary" text="已批准" />;
        }
        if (record.applyStatus === 2) {
          return <PureTag type="warning" text="已拒绝" />;
        }
        if (record.applyStatus === 3) {
          return <PureTag type="disabled" text="已取消" />;
        }

        return <PureTag type="error" text="已过期" />;
      },
    },
    {
      title: '申请时间',
      dataIndex: 'applyTime',
      key: 'applyTime',
      hideInSearch: true,
    },
    {
      title: '操作',
      width: 100,
      dataIndex: 'id',
      hideInSearch: true,
      render: (_: any, record: any) => {
        // applyStatus 申请状态：0-待审核，1-已批准，2-已拒绝，3-已取消，4-已过期
        // 处理：待审核状态的进行审核
        // 查看：①已拒绝：查看申请及拒绝理由；②已批准：查看申请及访问凭证信息。
        return (
          <RenderOptions
            options={
              [
                record.applyStatus === 0 ?
                  <Button
                    key="handle"
                    type="link"
                    onClick={() => {
                      setVisibleHandle(true);
                      setRowData(record);
                      setDoType('audit');
                    }}
                  >
                    处理
                  </Button> :
                  <Fragment />,
                <Button
                  key="view"
                  type="link"
                  onClick={() => {
                    setVisibleHandle(true);
                    setRowData(record);
                    setDoType('view');
                  }}
                >
                  查看
                </Button>,
              ]
            }
          />
        );
      },
    },
  ];

  const [visibleHandle, setVisibleHandle] = useState<boolean>(false);

  const [rowData, setRowData] = useState<any>({});

  const [doType, setDoType] = useState<'audit' | 'view'>('audit');

  const onOkHandle = (data: any) => {
    setRowData(data);
    actionRef.current?.reload();
  };

  const onCancelHandle = () => {
    setVisibleHandle(false);
  };

  return (
    <div>
      <ProTable
        options={false}
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 'auto',
          defaultFormItemsNumber: 3,
          span: { xs: 6, sm: 6, md: 6, lg: 6, xl: 6, xxl: 6 },
        }}
        columns={columns}
        scroll={{ y: 'calc(100vh - 344px)' }}
        request={(params: any) => {
          return findPageList(searchApplyDetail, params);
        }}
        pagination={{ defaultPageSize: 10, showQuickJumper: true }}
      />

      {/* 处理 */}
      <HandleModal
        visible={visibleHandle}
        rowData={rowData}
        doType={doType}
        onOk={onOkHandle}
        onCancel={onCancelHandle}
      />
    </div>
  );
}
