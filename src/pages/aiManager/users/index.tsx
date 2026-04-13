// AI管理-用户管理
import './index.less';

import React, { Fragment, useRef, useState } from 'react';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, message, Modal } from 'antd';
import RenderOptions from '@/pages/aiManager/components/RenderOptions';
import PureTag from '../components/PureTag';
import { getAgentUserList, handleAgentPlatformUserStateUpdate } from '@/services/AIManager';
import AddUserModal from './AddUserModal';
import UpdateUserPwdModal from './UpdateUserPwdModal';
import InvalidateUserModal from './InvalidateUserModal';
import ViewAgentModal from './ViewAgentModal';
import AuthAgentModal from './AuthAgentModal';
import { getAuthority } from '@/utils/authorityAiManager';
import { findPageList } from '@/utils/common';

export default function Index() {
  const isAdmin = getAuthority?.()?.roleCode === 'BFM_ADMIN';
  const actionRef = useRef<ActionType>();

  const [addVisible, setAddVisible] = useState<boolean>(false); // 新增用户弹窗
  const [updateVisible, setUpdateVisible] = useState<boolean>(false); // 修改用户密码弹窗
  const [invalidateVisible, setInvalidateVisible] = useState<boolean>(false); // 失效用户弹窗
  const [authAgentVisible, setAuthAgentVisible] = useState<boolean>(false); // 授权智能体弹窗
  const [viewAgentVisible, setViewAgentVisible] = useState<boolean>(false); // 查看智能体弹窗

  const [currentData, setCurrentData] = useState<any>({});

  const handleUpdate = async (userId: string, state: 'A' | 'D', reason?: string) => {
    const res = await handleAgentPlatformUserStateUpdate({
      userId,
      state,
      reason,
    });
    const { resultCode } = res || {};
    if (resultCode === '0') {
      message.success('操作成功');
      actionRef.current?.reload();
    }
  };

  const handleStateUpdate = (record: any) => {
    if (record?.state === 'A') {
      setInvalidateVisible(true);
      setCurrentData(record);
    }
    if (record?.state === 'D') {
      Modal.confirm({
        title: '确认启用',
        content: `确定将用户“${record.userName}”的账号设置为启用状态吗？`,
        okText: '确认启用',
        cancelText: '取消',
        onOk: () => {
          handleUpdate(record.userId, 'A');
        },
      });
    }
  };

  const columns: ProColumns[] = [
    {
      title: '用户名',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
      hideInSearch: true,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 180,
      hideInSearch: true,
    },
    {
      title: '角色',
      dataIndex: 'roleCode',
      key: 'roleCode',
      width: 80,
      hideInSearch: true,
      render: (_: any, record: any) => {
        let text = '';
        if (record.userId === '1') {
          text = '超级管理员';
        } else if (record.roleCode === 'agent_admin') {
          text = '平台管理员';
        } else {
          text = '普通用户';
        }
        return (
          <PureTag
            type={record.roleCode === 'agent_admin' ? 'admin' : 'user'}
            text={text}
          />
        );
      },
    },

    {
      title: '状态',
      dataIndex: 'state',
      key: 'state',
      width: 80,
      hideInSearch: true,
      valueType: 'select',
      render: (_: any, record: any) => {
        return <PureTag type={record.state === 'A' ? 'success' : 'disabled'} text={record.state === 'A' ? '正常' : '已失效'} />;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      hideInSearch: true,
    },
    {
      title: '操作',
      width: 100,
      dataIndex: 'id',
      hideInSearch: true,
      render: (_: any, record: any) => {
        return (
          <RenderOptions
            options={[
              isAdmin && record.roleCode === 'agent_admin' ? (
                <Button
                  key="update"
                  type="link"
                  onClick={() => {
                    setUpdateVisible(true);
                    setCurrentData(record);
                  }}
                >
                  修改密码
                </Button>
              ) : (
                <Fragment />
              ),
              isAdmin && record.roleCode === 'agent_admin' ? (
                <Button
                  key="state"
                  type="link"
                  onClick={() => {
                    handleStateUpdate(record);
                  }}
                >
                  {record.state === 'A' ? '失效' : '启用'}
                </Button>
              ) : (
                <Fragment />
              ),
              <Button
                key="auth"
                type="link"
                onClick={() => {
                  if (record.agentCount > 0) {
                    setViewAgentVisible(true);
                  } else {
                    setAuthAgentVisible(true);
                  }
                  setCurrentData(record);
                }}
              >
                授权
              </Button>,
            ]}
          />
        );
      },
    },
  ];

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
        scroll={{ y: 'calc(100vh - 408px)', x: 'max-content' }}
        toolBarRender={() => [
          isAdmin && (
            <Button
              key="add"
              type="primary"
              onClick={() => {
                setAddVisible(true);
              }}
            >
              新增
            </Button>
          ),
        ]}
        columns={columns}
        request={async (params: any) => {
          return findPageList(getAgentUserList, params);
        }}
        pagination={{ defaultPageSize: 10, showQuickJumper: true }}
      />
      <AddUserModal
        visible={addVisible}
        onSuccess={() => {
          setAddVisible(false);
          actionRef.current?.reload();
        }}
        onCancel={() => setAddVisible(false)}
      />
      <UpdateUserPwdModal
        visible={updateVisible}
        data={currentData}
        onSuccess={() => {
          setUpdateVisible(false);
          actionRef.current?.reload();
          setCurrentData(undefined);
        }}
        onCancel={() => {
          setUpdateVisible(false);
          setCurrentData(undefined);
        }}
      />
      <InvalidateUserModal
        visible={invalidateVisible}
        data={currentData}
        onSuccess={() => {
          setInvalidateVisible(false);
          actionRef.current?.reload();
          setCurrentData(undefined);
        }}
        onCancel={() => {
          setInvalidateVisible(false);
          setCurrentData(undefined);
        }}
      />
      <ViewAgentModal
        visible={viewAgentVisible}
        data={currentData}
        onCancel={() => {
          setViewAgentVisible(false);
          setCurrentData(undefined);
        }}
      />
      <AuthAgentModal
        visible={authAgentVisible}
        data={currentData}
        onSuccess={() => {
          setAuthAgentVisible(false);
          actionRef.current?.reload();
          setCurrentData(undefined);
        }}
        onCancel={() => {
          setAuthAgentVisible(false);
          setCurrentData(undefined);
        }}
      />
    </Fragment>
  );
}
