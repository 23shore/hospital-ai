// AI管理-智能体市场
import './index.less';

import React, { useEffect, useState } from 'react';
import { Skeleton, Tabs } from 'antd';
import { ProFormText } from '@ant-design/pro-components';
import MarketCard from './MarketCard';
import ApplyModal from './ApplyModal';
import { getAgentMarketList } from '@/services/AIManager';
import SearchBar from '../components/SearchBar';
import DetailModal from './DetailModal';
import { debounce } from '@/utils/common';

const defaultSearchValues = {
  current: 1,
  pageSize: undefined, // 需求不用分页
  status: 1, // 1-上架；只查询上架的智能体
  category: undefined, // 分类
  name: '', // 智能体名称
};

export default function AgentMarket() {
  const [activeKey, setActiveKey] = useState<string>('0');
  const [detailVisible, setDetailVisible] = useState<boolean>(false);
  const [detailData, setDetailData] = useState<any>({});
  const [applyVisible, setApplyVisible] = useState<boolean>(false);
  const [applyData, setApplyData] = useState<any>({});
  const [searchValues, setSearchValues] = useState<any>({
    ...defaultSearchValues,
  });
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const [list, setList] = useState<any[]>([]);

  const items = [
    {
      label: '全部',
      key: '0',
    },
    {
      label: '医疗诊断',
      key: '1',
    },
    {
      label: '治疗管理',
      key: '2',
    },
    {
      label: '病历管理',
      key: '3',
    },
    {
      label: '健康咨询',
      key: '4',
    },
  ];

  const onChange = (key: string) => {
    setActiveKey(key);
    setSearchValues({ ...searchValues, category: Number(key) || undefined });
  };

  const getList = async () => {
    setBtnLoading(true);
    const res = await getAgentMarketList(searchValues);
    setBtnLoading(false);
    const { resultCode, resultObject } = res || {};
    if (resultCode === '0') {
      setList(resultObject?.list || []);
    }
  };

  useEffect(() => {
    getList();
  }, [searchValues]);

  return (
    <div className="agent-market-wrap">
      <SearchBar
        btnLoading={btnLoading}
        queryItems={[<ProFormText label="关键词" name="name" placeholder="请输入智能体关键词搜索" />]}
        onFinish={debounce((values: any) => {
          setSearchValues({ ...searchValues, name: values?.name });
        })}
        onResetCallback={debounce(() => {
          setSearchValues({ ...searchValues, name: '' });
        })}
      />
      <Tabs onChange={onChange} activeKey={activeKey} items={items} />
      <div className="agent-market-card-list">
        <Skeleton loading={btnLoading} active paragraph={{ rows: 8 }}>
          {list.map((item: any) => (
            <div className="agent-market-card-item" key={item.agentId}>
              <MarketCard
                title={item.name}
                content={item.description}
                applyStatus={item.applyStatus}
                onDetailClick={() => {
                  setDetailVisible(true);
                  setDetailData({
                    name: item.name,
                    category: item.category,
                    description: item.description,
                  });
                }}
                onApplyClick={() => {
                  setApplyVisible(true);
                  setApplyData({
                    name: item.name,
                    agentId: item.agentId,
                    category: item.category,
                  });
                }}
              />
            </div>
          ))}
        </Skeleton>
      </div>
      <ApplyModal
        visible={applyVisible}
        data={applyData}
        title="申请使用"
        onOk={() => {
          setApplyVisible(false);
          getList();
        }}
        onCancel={() => {
          setApplyVisible(false);
        }}
      />
      <DetailModal
        visible={detailVisible}
        data={detailData}
        onCancel={() => {
          setDetailVisible(false);
        }}
      />
    </div>
  );
}
