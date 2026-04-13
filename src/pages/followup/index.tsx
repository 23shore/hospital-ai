/* eslint-disable */
import React, { useState, useEffect } from 'react';
import {
  Input,
  DatePicker,
  Button,
  Pagination,
  message,
  Empty,
  Avatar,
  Spin,
} from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { history } from 'umi';
import dayjs from 'dayjs';
import './index.less';
import FollowUpAnalysis from './components/FollowUpAnalysis';
import { queryPadPageList } from '@/services/followup';
import vConsoleManager from '@/utils/vconsole';
import AddPatientModal from './components/AddPatientModal';
import { useLoginContext } from '@/layouts/FollowUpLayout';
import { followupStateManager } from '@/utils/stateManager';
import 'dayjs/locale/zh-cn';
dayjs.locale('zh-cn');

const { Search } = Input;

interface PatientItem {
  id: string;
  personName: string;
  sex: string; // '1' 表示男性, '2' 表示女性
  age: number;
  avatar?: string;
  tags?: string; // 标签以逗号分隔的字符串
  mobile?: string;
  birthday?: string;
  [key: string]: any;
}

interface QueryParams {
  personName: string;
  startDate: string;
  current: number;
  size: number;
}

export default function FollowUp() {
  const { isLoggedIn, loginLoading } = useLoginContext();

  const [loading, setLoading] = useState(false);
  const [patientList, setPatientList] = useState<PatientItem[]>([]);
  const [total, setTotal] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [analysisRefreshTrigger, setAnalysisRefreshTrigger] = useState(0);

  const [queryParams, setQueryParams] = useState<QueryParams>({
    personName: '',
    startDate: dayjs().format('YYYY-MM-DD'),
    current: 1,
    size: 8,
  });
  // 分离输入框的值和搜索参数
  const [searchInputValue, setSearchInputValue] = useState('');
  // 分离日期选择器的值和搜索参数
  const [datePickerValue, setDatePickerValue] = useState(dayjs());

  // 获取初始查询参数（支持从状态管理器恢复状态）
  const getInitialQueryParams = () => {
    const savedState = followupStateManager.restoreState<QueryParams>();
    if (savedState) {
      setSearchInputValue(savedState.personName || '');
      setDatePickerValue(
        dayjs(savedState.startDate || dayjs().format('YYYY-MM-DD'))
      );
      const params = {
        personName: savedState.personName || '',
        startDate: savedState.startDate || dayjs().format('YYYY-MM-DD'),
        current: savedState.current || 1,
        size: savedState.size || 8,
      };
      setQueryParams(params);
      fetchPatientList(params);
      return;
    }

    // 默认查询参数
    setSearchInputValue('');
    setDatePickerValue(dayjs());
    const params = {
      personName: '',
      startDate: dayjs().format('YYYY-MM-DD'),
      current: 1,
      size: 8,
    };
    setQueryParams(params);
    fetchPatientList(params);
  };

  // 查询列表数据
  const fetchPatientList = async (params: QueryParams) => {
    // 检查登录状态
    if (!isLoggedIn) {
      console.warn('用户未登录，无法进行业务查询');
      return;
    }

    try {
      setLoading(true);
      const response = await queryPadPageList(params);

      // 适配新的返回格式：resultCode: "0" 表示成功
      if (response.resultCode === '0') {
        setPatientList(response.resultObject?.list || []);
        setTotal(response.resultObject?.total || 0);
      } else {
        message.error(response.resultMsg || '查询失败');
      }
    } catch (error) {
      console.error('查询患者列表失败:', error);
      message.error('查询失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 登录成功后初始化查询
  useEffect(() => {
    if (isLoggedIn && !loginLoading) {
      console.log('登录成功，开始初始化查询');
      getInitialQueryParams();
    }
  }, [isLoggedIn, loginLoading]);

  // 搜索处理
  const handleSearch = (value: string) => {
    if (!isLoggedIn) {
      message.warning('请先登录');
      return;
    }

    const newParams = {
      ...queryParams,
      personName: value.trim(),
      current: 1, // 重置到第一页
    };
    setQueryParams(newParams);
    setSearchInputValue(value.trim()); // 同步输入框的值
    followupStateManager.saveState(newParams);
    fetchPatientList(newParams);
  };

  // 日期切换处理
  const handleDateChange = (date: any, dateString: string) => {
    if (!isLoggedIn) {
      message.warning('请先登录');
      return;
    }

    const newParams = {
      ...queryParams,
      startDate: dateString || dayjs().format('YYYY-MM-DD'),
      current: 1, // 重置到第一页
    };
    setQueryParams(newParams);
    setDatePickerValue(date); // 同步日期选择器的值
    followupStateManager.saveState(newParams);
    fetchPatientList(newParams);
  };

  // 分页处理
  const handlePageChange = (page: number, pageSize?: number) => {
    if (!isLoggedIn) {
      message.warning('请先登录');
      return;
    }

    const newParams = {
      ...queryParams,
      current: page,
      size: pageSize || queryParams.size,
    };
    setQueryParams(newParams);
    followupStateManager.saveState(newParams);
    fetchPatientList(newParams);
  };

  // 刷新数据
  const handleRefresh = () => {
    if (!isLoggedIn) {
      message.warning('请先登录');
      return;
    }
    // 清空状态管理器
    followupStateManager.clearState();
    // 重置查询参数
    const params = {
      personName: '',
      startDate: dayjs().format('YYYY-MM-DD'),
      current: 1,
      size: 8,
    };
    setQueryParams(params);
    setSearchInputValue('');
    setDatePickerValue(dayjs());
    fetchPatientList(params);
  };

  // 新增患者按钮处理
  const handleAddPatient = () => {
    if (!isLoggedIn) {
      message.warning('请先登录');
      return;
    }
    // history.push(`/followup/tongue?personId=${123}&returnParams=${encodeURIComponent(123)}`);
    setShowAddModal(true);
  };

  // 新增患者成功回调
  const handleAddPatientSuccess = () => {
    // 重置查询参数
    const params = {
      personName: '',
      startDate: dayjs().format('YYYY-MM-DD'),
      current: 1,
      size: 8,
    };
    setQueryParams(params);
    setSearchInputValue('');
    setDatePickerValue(dayjs()); // 重置日期选择器的值
    fetchPatientList(queryParams);

    // 触发统计组件刷新
    setAnalysisRefreshTrigger(prev => prev + 1);
  };

  // 详情按钮处理
  const handleViewDetail = (item: any) => {
    // window?.Android?.openPdfInBrowser("https://minio-test.aidjyun.com:9000/lcdp-dev/lcdp-app-platform-dev/2025/07/10/44896b26-b74d-4498-89cf-41e4ced9e9aa.pdf?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=minioadmin%2F20250812%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20250812T063331Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&X-Amz-Signature=8d801b9b778f85ec1bbdcb261c8f79c15091290548c98bc3d6a09cda51e9ed1b");
    // return
    // 保存当前页面状态
    followupStateManager.saveState(queryParams);

    history.push(
      `/followup/detail?personId=${item.personId}&startDate=${item.startDate}`
    );
  };

  useEffect(() => {
    // 初始化VConsole
    const vConsoleInstance = vConsoleManager.init();

    // 清理函数
    return () => {
      if (vConsoleInstance) {
        vConsoleManager.destroy();
      }
    };
  }, []);

  // 如果正在登录，显示登录状态
  if (loginLoading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '300px',
        }}
      >
        <Spin size="large" tip="登录中..." />
      </div>
    );
  }

  // 如果未登录，显示提示信息
  if (!isLoggedIn) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '300px',
          flexDirection: 'column',
        }}
      >
        <div style={{ fontSize: '16px', color: '#666' }}>
          请先登录后再进行操作
        </div>
      </div>
    );
  }

  const handleFollowUp = (item: any) => {
    // 保存当前页面状态
    followupStateManager.saveState(queryParams);

    history.push(
      `/followup/question/home?personId=${item.personId}&planId=${item.planId}&startDate=${item.startDate || dayjs().format('YYYY-MM-DD')}`
    );
  };

  return (
    <div className="follow-up-page">
      <FollowUpAnalysis refreshTrigger={analysisRefreshTrigger} />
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
          // enterButton="搜索"
        />
        <DatePicker
          inputReadOnly
          allowClear={false}
          value={datePickerValue}
          onChange={(date, dateString) => {
            // 更新日期选择器的值并立即触发搜索
            setDatePickerValue(date);
            if (date) {
              handleDateChange(date, dateString as string);
            }
          }}
          size="large"
          disabledDate={current => {
            // 禁用今天以后的日期
            return current && current > dayjs().endOf('day');
          }}
          onFocus={e => {
            // 阻止输入框获得焦点
            e.target.blur();
            console.log('DatePicker input focus 事件被阻止');
          }}
          onOpenChange={open => {
            console.log('📅 DatePicker 状态变化:', open ? '打开' : '关闭');

            if (open) {
              // 使用VConsole管理器调用Android方法
              vConsoleManager.disableSoftKeyboard();

              // 确保所有input失去焦点
              const activeElement = document.activeElement as HTMLElement;
              if (activeElement && activeElement.tagName === 'INPUT') {
                activeElement.blur();
                console.log('✅ 强制input失去焦点');
              }
            }
          }}
          onClick={() => {
            console.log('📅 DatePicker 被点击');
            // 预防性调用禁用软键盘
            vConsoleManager.disableSoftKeyboard();
          }}
          getPopupContainer={() =>
            document.getElementsByClassName('follow-up-page')[0] as HTMLElement
          }
        />
        <span className="reload-icon" onClick={handleRefresh}>
          <ReloadOutlined />
        </span>
        <Button
          size="large"
          type="default"
          onClick={handleAddPatient}
          disabled={datePickerValue && datePickerValue.isBefore(dayjs(), 'day')}
        >
          新增患者
        </Button>
        <Button
          size="large"
          type="default"
          onClick={() => {
            history.push('/followup/statics');
          }}
        >
          统计
        </Button>
      </div>
      <div className="follow-up-list">
        <Spin spinning={loading}>
          <div
            className={`follow-up-list-content ${patientList.length <= 0 ? 'follow-up-list-content-no-data' : ''}`}
          >
            {patientList.length > 0 ? (
              patientList.map((item, index) => (
                <div className="follow-up-list-item" key={item.id || index}>
                  {item.status === 0 && <div className="list-item-dot"></div>}
                  <div className="list-item-head">
                    <div className="list-item-head-avatar">
                      <Avatar
                        size={56}
                        src={
                          item.headImg ||
                          require('@/assets/image/followup/head.png')
                        }
                      />
                    </div>
                    <div className="list-item-head-name">
                      <div className="list-item-head-name-text">
                        {item.personName || '未知'}
                      </div>
                      <div className="list-item-head-name-text">
                        <span>{item.sex === '1' ? '男' : '女'}</span>
                        <span>{item.age ? `${item.age}岁` : '未知'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="list-item-tags">
                    {item.tags && item.tags.split(',').length > 0 ? (
                      (() => {
                        const tags = item.tags
                          .split(',')
                          .filter(tag => tag.trim()); // 过滤空标签
                        if (tags.length <= 3) {
                          // 标签数量不超过3个，全部显示
                          return tags.map((disease, idx) => (
                            <div className="list-item-tag" key={idx}>
                              <span>{disease}</span>
                            </div>
                          ));
                        } else {
                          // 标签数量超过3个，显示前2个 + 数量提示
                          const visibleTags = tags.slice(0, 2);
                          const remainingCount = tags.length - 2;
                          return [
                            ...visibleTags.map((disease, idx) => (
                              <div className="list-item-tag" key={idx}>
                                <span>{disease}</span>
                              </div>
                            )),
                            <div className="list-item-tag" key="more">
                              <span>+{remainingCount}</span>
                            </div>,
                          ];
                        }
                      })()
                    ) : (
                      // <div className="list-item-tag">暂无疾病信息</div>
                      <div className="no-tag"></div>
                    )}
                  </div>
                  <div className="list-item-btns">
                    {item.status === 0 && (
                      <span
                        className="line"
                        onClick={() => handleFollowUp(item)}
                      >
                        随访
                      </span>
                    )}

                    <span onClick={() => handleViewDetail(item)}>详情</span>
                  </div>
                </div>
              ))
            ) : (
              <Empty description="暂无数据" />
            )}
          </div>
        </Spin>

        <div className="follow-up-pagination">
          <Pagination
            current={queryParams.current}
            total={total}
            pageSize={queryParams.size}
            showQuickJumper
            showTotal={total => `共 ${total} 条记录`}
            onChange={handlePageChange}
          />
        </div>
      </div>
      {showAddModal && (
        <AddPatientModal
          open={showAddModal}
          onCancel={() => setShowAddModal(false)}
          onSuccess={handleAddPatientSuccess}
        />
      )}
    </div>
  );
}
