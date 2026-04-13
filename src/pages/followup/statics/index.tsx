import React, { useState, useEffect } from 'react';
import './index.less';
import dayjs from 'dayjs';
import { DatePicker, Input, Table, Button, message, Tooltip } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
// import vConsoleManager from '@/utils/vconsole';
import { reportPageList } from '@/services/followup';
import { history } from 'umi';
import { staticsStateManager } from '@/utils/stateManager';

const { Search } = Input;
const { RangePicker } = DatePicker;

interface StaticsPageState {
  searchInputValue: string;
  dateRangeValue: {
    startDate: string;
    endDate: string;
  } | null;
  pagination: {
    current: number;
    pageSize: number;
  };
}

const Statics = () => {
  const [searchInputValue, setSearchInputValue] = useState('');
  const [dateRangeValue, setDateRangeValue] = useState<any>(null);
  const [searchResult, setSearchResult] = useState<any[]>([]);
  const [searchResultLoading, setSearchResultLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 8,
    total: 0,
    showSizeChanger: false,
    showQuickJumper: false,
    showTotal: (total: number, range: [number, number]) => `共 ${total} 条记录`,
  });

  // 获取初始状态（支持从状态管理器恢复状态）
  const getInitialState = (): StaticsPageState => {
    const savedState = staticsStateManager.restoreState<StaticsPageState>();
    if (savedState) {
      return savedState;
    }

    // 默认状态
    return {
      searchInputValue: '',
      dateRangeValue: null,
      pagination: {
        current: 1,
        pageSize: 8,
      },
    };
  };

  // 保存当前状态
  const saveCurrentState = () => {
    const currentState: StaticsPageState = {
      searchInputValue,
      dateRangeValue: dateRangeValue ? {
        startDate: dateRangeValue[0].format('YYYY-MM-DD'),
        endDate: dateRangeValue[1].format('YYYY-MM-DD'),
      } : null,
      pagination: {
        current: pagination.current,
        pageSize: pagination.pageSize,
      },
    };
    staticsStateManager.saveState(currentState);
  };

  // 获取统计数据
  const fetchReportData = async (params: {
    startDate: string;
    endDate: string;
    personName?: string;
    current: number;
    pageSize: number;
  }) => {
    try {
      setSearchResultLoading(true);
      const response = await reportPageList(params);
      if (response.resultCode === '0') {
        const { list, total, pageNum, pageSize } = response.resultObject || {};
        setSearchResult(list || []);
        setPagination(prev => ({
          ...prev,
          current: pageNum,
          pageSize,
          total,
        }));
      } else {
        message.error(response.resultMsg || '获取统计数据失败');
      }
    } catch (error) {
      message.error('获取统计数据失败');
      console.error('获取统计数据失败:', error);
    } finally {
      setSearchResultLoading(false);
    }
  };

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchInputValue(value);
    const params = {
      startDate: dateRangeValue ? dateRangeValue[0].format('YYYY-MM-DD') : '',
      endDate: dateRangeValue ? dateRangeValue[1].format('YYYY-MM-DD') : '',
      personName: value,
      current: 1,
      pageSize: pagination.pageSize,
    };
    fetchReportData(params);
    
    // 更新分页状态并保存
    setPagination(prev => ({
      ...prev,
      current: 1,
    }));
    
    // 延迟保存状态，确保状态更新完成
    setTimeout(() => {
      saveCurrentState();
    }, 100);
  };

  // 处理日期范围变化
  const handleDateRangeChange = (dates: any) => {
    setDateRangeValue(dates);
    if (dates && dates[0] && dates[1]) {
      const params = {
        startDate: dates[0].format('YYYY-MM-DD'),
        endDate: dates[1].format('YYYY-MM-DD'),
        personName: searchInputValue,
        current: 1,
        pageSize: pagination.pageSize,
      };
      fetchReportData(params);
      
      // 更新分页状态并保存
      setPagination(prev => ({
        ...prev,
        current: 1,
      }));
      
      // 延迟保存状态，确保状态更新完成
      setTimeout(() => {
        saveCurrentState();
      }, 100);
    }
  };

  // 处理刷新
  const handleRefresh = () => {
    // 清空状态管理器
    staticsStateManager.clearState();
    
    setSearchInputValue('');
    setDateRangeValue(null);
    setPagination(prev => ({
      ...prev,
      current: 1,
    }));
    
    const params = {
      startDate: '',
      endDate: '',
      personName: '',
      current: 1,
      pageSize: pagination.pageSize,
    };
    fetchReportData(params);
  };

  // 处理分页变化
  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    const params = {
      startDate: dateRangeValue ? dateRangeValue[0].format('YYYY-MM-DD') : '',
      endDate: dateRangeValue ? dateRangeValue[1].format('YYYY-MM-DD') : '',
      personName: searchInputValue,
      current: pagination.current,
      pageSize: pagination.pageSize,
    };
    fetchReportData(params);
    
    // 更新分页状态并保存
    setPagination(prev => ({
      ...prev,
      current: pagination.current,
      pageSize: pagination.pageSize,
    }));
    
    // 延迟保存状态，确保状态更新完成
    setTimeout(() => {
      saveCurrentState();
    }, 100);
  };

  // 初始化加载数据
  useEffect(() => {
    const initialState = getInitialState();
    
    // 恢复搜索输入值
    setSearchInputValue(initialState.searchInputValue);
    
    // 恢复日期范围
    if (initialState.dateRangeValue) {
      const { startDate, endDate } = initialState.dateRangeValue;
      setDateRangeValue([
        dayjs(startDate),
        dayjs(endDate),
      ]);
    }
    
    // 恢复分页状态
    setPagination(prev => ({
      ...prev,
      current: initialState.pagination.current,
      pageSize: initialState.pagination.pageSize,
    }));
    
    // 使用恢复的状态获取数据
    const params = {
      startDate: initialState.dateRangeValue ? initialState.dateRangeValue.startDate : '',
      endDate: initialState.dateRangeValue ? initialState.dateRangeValue.endDate : '',
      personName: initialState.searchInputValue,
      current: initialState.pagination.current,
      pageSize: initialState.pagination.pageSize,
    };
    fetchReportData(params);
  }, []);

  const columns = [
    {
      title: '患者姓名',
      dataIndex: 'personName',
      key: 'personName',
      width: 80,
      fixed: 'left' as const,
    },
    {
      title: '性别',
      dataIndex: 'sex',
      width: 60,
      key: 'sex',
      render: (text: number) => (text === 1 ? '男' : '女'),
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
      width: 60,
    },
    {
      title: '手机号',
      dataIndex: 'mobile',
      key: 'mobile',
      width: 100,
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',

      render: (tags: string) => {
        // 超过8个字...,点击显示tooltip
        if (tags && tags.length > 8) {
          return <Tooltip title={tags}>{`${tags.slice(0, 8)}...`}</Tooltip>;
        }
        return tags;
      },
    },
    {
      title: '随访计划',
      dataIndex: 'planName',
      key: 'planName',
    },
    {
      title: '医生',
      dataIndex: 'staffName',
      key: 'staffName',
    },
    {
      title: '随访日期',
      dataIndex: 'createDate',
      key: 'createDate',
      render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD') : '-'),
    },
    {
      title: '血压值（收缩压/舒张压）',
      dataIndex: 'bloodPressure',
      key: 'bloodPressure',
      render: (text: string) => {
        const blood = text ? JSON.parse(text) : {};
        return blood.sbp ? `${blood.sbp}/${blood.dbp}mmHg` : '-';
      },
    },
    {
      title: '中医证型',
      dataIndex: 'report',
      key: 'report',
      render: (text: string) => text || '-',
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right' as const,
      width: 60,
      render: (text: string, record: any) => {
        return (
          <Button
            type="link"
            onClick={() => {
              console.log('查看详情:', record);
              // 保存当前页面状态
              saveCurrentState();
              // 跳转到详情页面
              history.push(
                `/followup/detail?personId=${record.personId}&startDate=${record.createDate}`
              );
            }}
          >
            详情
          </Button>
        );
      },
    },
  ];

  return (
    <div className="follow-up-statics">
      <div className="follow-up-search">
        <Search
          addonBefore="患者姓名"
          placeholder="请输入患者姓名进行搜索"
          allowClear
          onSearch={handleSearch}
          size="large"
          value={searchInputValue}
          onChange={e => {
            // 只更新输入框的值，不触发搜索
            setSearchInputValue(e.target.value);
          }}
        />
        <RangePicker
          inputReadOnly
          style={{ width: 300 }}
          allowClear={false}
          value={dateRangeValue}
          onChange={dates => {
            // 更新日期范围选择器的值并立即触发搜索
            setDateRangeValue(dates);
            if (dates && dates[0] && dates[1]) {
              handleDateRangeChange(dates);
            }
          }}
          size="large"
          disabledDate={current => {
            // 禁用今天以后的日期
            return current && current > dayjs().endOf('day');
          }}
          onFocus={() => {
            // 阻止输入框获得焦点
            // e.target.blur();
            // console.log("RangePicker input focus 事件被阻止");
          }}
          onOpenChange={open => {
            console.log('📅 RangePicker 状态变化:', open ? '打开' : '关闭');

            if (open) {
              // 使用VConsole管理器调用Android方法
              // vConsoleManager.disableSoftKeyboard();
              // // 确保所有input失去焦点
              // const activeElement = document.activeElement as HTMLElement;
              // if (activeElement && activeElement.tagName === "INPUT") {
              //     activeElement.blur();
              //     console.log("✅ 强制input失去焦点");
              // }
            }
          }}
          onClick={() => {
            console.log('📅 RangePicker 被点击');
            // 预防性调用禁用软键盘
            // vConsoleManager.disableSoftKeyboard();
          }}
          getPopupContainer={() =>
            document.getElementsByClassName(
              'follow-up-statics'
            )[0] as HTMLElement
          }
        />
        <span className="reload-icon" onClick={handleRefresh}>
          <ReloadOutlined />
        </span>
      </div>
      <div className="follow-up-statics-content">
        <Table
          size="small"
          columns={columns}
          scroll={{ x: 'max-content' }}
          dataSource={searchResult}
          loading={searchResultLoading}
          pagination={pagination}
          onChange={handleTableChange}
          rowKey="id"
        />
      </div>
    </div>
  );
};

export default Statics;
