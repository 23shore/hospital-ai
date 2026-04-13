// AI管理-智能体管理
import React, { Fragment, useRef, useState } from 'react';
import { Button, message, Modal } from 'antd';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { findPageList } from '@/utils/common';
import { searchAgentDetail, updateAgentStatus } from '@/services/AIManager';
import './index.less';

import PureTag from '@/pages/aiManager/components/PureTag';
import RenderOptions from '@/pages/aiManager/components/RenderOptions';
import FormModal from '@/pages/aiManager/agents/FormModal';
import DetailModal from '@/pages/aiManager/agents/DetailModal';

export default function Index() {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns[] = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 400,
      ellipsis: true,
      hideInSearch: true,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 90,
      valueType: 'select',
      initialValue: '',
      fieldProps: {
        options: [
          {
            label: '全部',
            value: '',
          },
          {
            label: '医疗诊断',
            value: 1,
          },
          {
            label: '治疗管理',
            value: 2,
          },
          {
            label: '病历管理',
            value: 3,
          },
          {
            label: '健康咨询',
            value: 4,
          },
        ],
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      valueType: 'select',
      initialValue: '',
      fieldProps: {
        options: [
          {
            label: '全部',
            value: '',
          },
          {
            label: '未上架',
            value: 0,
          },
          {
            label: '已上架',
            value: 1,
          },
        ],
      },
      render: (_: any, record: any) => {
        return <PureTag type={record.status === 1 ? 'success' : 'disabled'} text={record.status === 1 ? '已上架' : '未上架'} />;
      },
    },
    {
      title: '开通数',
      dataIndex: 'accessNum',
      key: 'accessNum',
      width: 80,
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 200,
      hideInSearch: true,
    },
    {
      title: '操作',
      width: 140,
      dataIndex: 'id',
      hideInSearch: true,
      render: (_: any, record: any) => {
        return (
          <RenderOptions
            options={[
              <Button
                key="view"
                type="link"
                onClick={() => onViewAgent(record)}
              >
                查看
              </Button>,
              <Button
                key="edit"
                type="link"
                onClick={() => onEditAgent(record)}
              >
                编辑
              </Button>,
              record.status === 0 ?
                <Button
                  key="launch"
                  type="link"
                  onClick={() => onLaunchAgent(record)}
                >
                  上架
                </Button> : <Fragment />,
              record.status === 1 ?
                <Button
                  key="down"
                  type="link"
                  onClick={() => onDownAgent(record)}
                >
                  下架
                </Button> : <Fragment />,
            ]}
          />
        );
      },
    },
  ];

  const [visible, setVisible] = useState<boolean>(false);

  const [visibleDetail, setVisibleDetail] = useState<boolean>(false);

  const [rowData, setRowData] = useState<boolean>(false);

  const onViewAgent = (record: any) => {
    setVisibleDetail(true);
    setRowData(record);
  };

  const onEditAgent = (record: any) => {
    setVisible(true);
    setRowData(record);
  };

  const onLaunchAgent = (record: any) => {
    Modal.confirm({
      title: `确定上架 ${record.name} 吗？`,
      onOk: () => {
        updateAgentStatusApi(record.agentId, record.status === 1 ? 0 : 1);
      },
    });
  };

  const onDownAgent = (record: any) => {
    Modal.confirm({
      title: `确定下架 ${record.name} 吗？`,
      onOk: () => {
        updateAgentStatusApi(record.agentId, record.status === 1 ? 0 : 1);
      },
    });
  };

  // 上下架接口
  const updateAgentStatusApi = async (agentId: string, status: 0 | 1) => {
    const res: any = await updateAgentStatus({ agentId, status });
    if (res.resultCode === '0') {
      actionRef.current?.reload();
      message.success('操作成功');
    }
  };

  return (
    <Fragment>
      <ProTable
        options={false}
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 'auto',
          defaultFormItemsNumber: 3,
          span: { xs: 6, sm: 6, md: 6, lg: 6, xl: 6, xxl: 6 },
        }}
        scroll={{ y: 'calc(100vh - 344px)' }}
        columns={columns}
        request={(params: any) => {
          return findPageList(searchAgentDetail, params);
        }}
        pagination={{ defaultPageSize: 10, showQuickJumper: true }}
      />
      {/* 查看 */}
      <DetailModal
        visible={visibleDetail}
        rowData={rowData}
        onCancel={() => setVisibleDetail(false)}
      />
      {/* 编辑表单 */}
      <FormModal
        visible={visible}
        rowData={rowData}
        onOk={async () => {
          actionRef.current?.reload();
          setVisible(false);
        }}
        onCancel={() => setVisible(false)}
      />
    </Fragment>
  );
}
