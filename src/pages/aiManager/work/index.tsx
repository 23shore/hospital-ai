// AI管理-工作台
import './index.less';

import React, { useEffect, useState } from 'react';
import { Skeleton, Tabs } from 'antd';
import WorkspaceCard from './WorkspaceCard';
import { getWorkspaceAgentList, getWorkspaceAgentStatistics } from '@/services/AIManager';
import DetailModal from './DetailModal';
import ReapplyModal from './ReapplyModal';
import CancelModal from './CancelModal';
import ViewModal from './ViewModal';

const defaultSearchValues = {
  current: 1,
  pageSize: undefined, // 需求不用分页
  applyStatus: '', // 智能体状态
  agentName: '', // 智能体名称
};

export default function Workspace() {
  const [activeKey, setActiveKey] = useState<string>('all');

  const [btnLoading, setBtnLoading] = useState<boolean>(false);

  const [viewVisible, setViewVisible] = useState<boolean>(false);
  const [detailVisible, setDetailVisible] = useState<boolean>(false);
  const [reapplyVisible, setReapplyVisible] = useState<boolean>(false);
  const [cancelVisible, setCancelVisible] = useState<boolean>(false);

  const [currentData, setCurrentData] = useState<any>({});
  const [items, setItems] = useState<any[]>([
    {
      label: '全部申请（0）',
      key: 'all',
    },
    {
      label: '已开通（0）',
      key: '1',
    },
    {
      label: '待审核（0）',
      key: '0',
    },
    {
      label: '已拒绝（0）',
      key: '2',
    },
    {
      label: '已过期（0）',
      key: '4',
    },
    {
      label: '已取消（0）',
      key: '3',
    },
  ]);
  const [searchValues, setSearchValues] = useState<any>({
    ...defaultSearchValues,
  });
  const [list, setList] = useState<any[]>([]);

  const onChange = (key: string) => {
    setActiveKey(key);
    setSearchValues({ ...searchValues, applyStatus: key === 'all' ? undefined : key });
  };

  const getCount = async () => {
    const res = await getWorkspaceAgentStatistics(searchValues);
    const { resultCode, resultObject } = res || {};
    if (resultCode === '0') {
      const newItems = items.map(item => {
        switch (item.key) {
          case '1':
            return {
              ...item,
              label: `已开通（${resultObject?.num1 || 0}）`,
            };
          case '0':
            return {
              ...item,
              label: `待审核（${resultObject?.num0 || 0}）`,
            };
          case '2':
            return {
              ...item,
              label: `已拒绝（${resultObject?.num2 || 0}）`,
            };
          case '4':
            return {
              ...item,
              label: `已过期（${resultObject?.num4 || 0}）`,
            };
          case '3':
            return {
              ...item,
              label: `已取消（${resultObject?.num3 || 0}）`,
            };
          case 'all':
            return {
              ...item,
              label: `全部申请（${resultObject?.total || 0}）`,
            };
          default:
            return {
              ...item,
              label: '未知（0）',
            };
        }
      });
      setItems(newItems);
    }
  };

  const getList = async () => {
    setBtnLoading(true);
    const res = await getWorkspaceAgentList(searchValues);
    setBtnLoading(false);
    const { resultCode, resultObject } = res || {};
    if (resultCode === '0') {
      setList(resultObject?.list || []);
    }
  };

  useEffect(() => {
    getCount();
  }, []);

  useEffect(() => {
    getList();
  }, [searchValues]);

  return (
    <div className="workspace-wrap">
      <div className="workspace-sub-title">管理您的智能体申请和使用情况</div>
      <Tabs onChange={onChange} activeKey={activeKey} items={items} />
      <div className="workspace-card-list">
        <Skeleton loading={btnLoading} active paragraph={{ rows: 8 }}>
          {list.map((item: any) => (
            <div className="workspace-card-item" key={item.id}>
              <WorkspaceCard
                data={item}
                onView={() => {
                  setCurrentData(item);
                  setViewVisible(true);
                }}
                onDetail={() => {
                  setCurrentData(item);
                  setDetailVisible(true);
                }}
                onReapply={() => {
                  setCurrentData(item);
                  setReapplyVisible(true);
                }}
                onCancel={() => {
                  setCurrentData(item);
                  setCancelVisible(true);
                }}
              />
            </div>
          ))}
        </Skeleton>
      </div>
      <ViewModal
        visible={viewVisible}
        data={currentData}
        onCancel={() => {
          setViewVisible(false);
          setCurrentData(undefined);
        }}
      />
      <ReapplyModal
        visible={reapplyVisible}
        data={currentData}
        title="重新申请"
        onOk={() => {
          setReapplyVisible(false);
          setCurrentData(undefined);
          getCount();
          getList();
        }}
        onCancel={() => {
          setReapplyVisible(false);
          setCurrentData(undefined);
        }}
      />
      <DetailModal
        visible={detailVisible}
        data={currentData}
        onCancel={() => {
          setDetailVisible(false);
          setCurrentData(undefined);
        }}
      />
      <CancelModal
        visible={cancelVisible}
        data={currentData}
        onSuccess={() => {
          setCancelVisible(false);
          setCurrentData(undefined);
          getCount();
          getList();
        }}
        onCancel={() => {
          setCancelVisible(false);
          setCurrentData(undefined);
        }}
      />
    </div>
  );
}
