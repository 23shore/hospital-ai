// AI管理-用户管理
import React, { useRef } from 'react';
import './index.less';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, message } from 'antd';
// import { PlusOutlined } from '@ant-design/icons';
// import { findPageList } from '@/utils/common';
import RenderOptions from '@/pages/aiManager/components/RenderOptions';

export default function Index() {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns[] = [
    {
      title: '角色',
      dataIndex: 'name',
      key: 'name',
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
              <Button
                key="view"
                type="link"
                onClick={() => {
                  console.log(1);
                  message.success('ToDo：设计图');
                  // setCurrentRow(record);
                  // onAddFormVisible(true, false);
                }}
              >
                编辑
              </Button>,
            ]}
          />
        );
      },
    },
  ];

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
        // toolBarRender={(_action, _rows) => [
        //   <Button
        //     key="add"
        //     type="primary"
        //     icon={<PlusOutlined />}
        //     onClick={() => {
        //       // onAddFormVisible(true, false);
        //     }}
        //   >
        //     新增
        //   </Button>
        // ]}
        columns={columns}
        request={(params: any) => {
          // return findPageList(getListApi, params); // 正式接入数据的写法请用findPageList方法
          // 此写法是渲染UI时测试用的
          return {
            data: [{ id: 1, name: '测试1' }, { id: 2, name: '测试2' }],
            success: true,
            total: 2,
          };
        }}
        pagination={{ defaultPageSize: 10, showQuickJumper: true }}
      />

    </div>
  );
}
