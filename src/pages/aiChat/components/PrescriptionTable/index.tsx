import PureModal from '@/components/PureModal';
import SearchBar from '@/components/SearchBar';
import TableOwn from '@/components/Table';
import { useModel } from '@/hooks';
import { getPrescriptionList } from '@/services/AIChat';
import { ProFormText } from '@ant-design/pro-components';
import { message } from 'antd';
import React, { useEffect, useState } from 'react';
import './index.less';

const PrescriptionTable = (props: {
  prescriptionKey: string;
  onCancel: () => void;
  onSend: (prescriptionName: string) => void;
}) => {
  const { prescriptionKey, onCancel, onSend } = props;
  const [model]: any = useModel();

  const [list, setList] = useState<any>([]); // 表格数据
  const [searchValues, setSearchValues] = useState<any>({}); // 搜索条件
  const [pagination, setPagination] = useState<any>({
    current: 1,
    pageSize: 10,
    total: 0,
    pages: 0,
  }); // 分页
  // const [searchRef, setSearchRef] = useState<any>(null); // 搜索栏ref
  const [loading, setLoading] = useState<boolean>(false);

  const columns: any = [
    {
      title: '材料与专著',
      dataIndex: 'preSource',
      fixed: 'left',
      render: (text: string) => {
        return <div style={{ whiteSpace: 'nowrap' }}>{text}</div>;
      },
    },
    {
      title: '方剂名称',
      dataIndex: 'preName',
      fixed: 'left',
      render: (text: string) => {
        return (
          <div
            className={`prescription-name ${model}`}
            onClick={() => {
              onSend(text);
              onCancel();
            }}
          >
            {text}
          </div>
        );
      },
    },
    {
      title: '组成',
      dataIndex: 'preComposition',
      width: 300,
    },
    {
      title: '主治',
      dataIndex: 'preTreated',
      width: 300,
    },
  ];

  // 获取表格数据
  const getTableData = async (pageNum?: number, pageSize?: number) => {
    setLoading(true);
    const params = {
      ...searchValues,
      sortByPreSource: true,
      preKey: prescriptionKey,
      current: pageNum || pagination.current,
      pageSize: pageSize || pagination.pageSize,
    };

    const { resultCode: code, resultObject: data, resultMsg: msg } = await getPrescriptionList(params);
    setLoading(false);
    if (code === '0') {
      if (data) {
        setList(data.list);
        setPagination({
          current: data.pageNum,
          pageSize: data.pageSize,
          total: data.total,
          pages: data.pages,
        });
      }
    } else {
      message.error(msg);
    }
  };

  // 表格分页
  const onTableChange = (pagination: any) => {
    getTableData(pagination.current, pagination.pageSize);
  };
  // 查询
  const onSearch = (values: any = {}) => {
    setSearchValues({ ...searchValues, ...values });
  };

  useEffect(() => {
    if (prescriptionKey) {
      getTableData();
    }
  }, [prescriptionKey, searchValues]);

  return (
    <PureModal title="查看" width={880} onCancel={onCancel} footer={null}>
      <div className="prescription-table">
        <SearchBar
          // getFormRef={(res: any) => setSearchRef(res)}
          queryItems={[
            <ProFormText key="preSource" name="preSource" label="材料名称" placeholder="请输入" allowClear />,
            <ProFormText key="preName" name="preName" label="方剂名称" placeholder="请输入" allowClear />,
            <ProFormText key="preComposition" name="preComposition" label="组成" placeholder="请输入" allowClear />,
            <ProFormText key="preTreated" name="preTreated" label="主治" placeholder="请输入" allowClear />,
          ]}
          onFinish={(values: any) => {
            onSearch(values);
          }}
          onResetCallback={() => {
            setSearchValues({});
          }}
        />
        <TableOwn
          rowKey="preId"
          bordered
          loading={loading}
          dataSource={list}
          columns={columns}
          scroll={{ x: 'max-content' }}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
          }}
          onChange={onTableChange}
        />
      </div>
    </PureModal>
  );
};

export default PrescriptionTable;
