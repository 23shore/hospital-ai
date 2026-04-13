import React, { useState, useEffect } from 'react';
import { Input, Button, message, Modal, Empty, Spin } from 'antd';
import { ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import {
  getFollowUpPlanList,
  toggleFollowUpPlanStatus,
  deleteFollowUpPlan,
} from '../../../services/followup';
import './index.less';
import AddPlanModal from '../components/AddPlanModal';
import QuestionDetail from '../components/QuestionDetail';

const { Search } = Input;
const FollowUpPlan = () => {
  const [searchInputValue, setSearchInputValue] = useState('');
  const [addPlanModalVisible, setAddPlanModalVisible] = useState(false);
  const [planList, setPlanList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  // QuestionDetail弹窗相关状态
  const [questionDetailOpen, setQuestionDetailOpen] = useState(false);
  const [selectedQuestionnaireId, setSelectedQuestionnaireId] =
    useState<string>('');

  // 获取计划列表
  const fetchPlanList = async (planName?: string) => {
    try {
      setLoading(true);
      const response = await getFollowUpPlanList({ planName });
      if (response.resultCode === '0') {
        setPlanList(response.resultObject || []);
      } else {
        message.error(response.resultMsg || '获取计划列表失败');
      }
    } catch (error) {
      message.error('获取计划列表失败');
      console.error('获取计划列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时获取计划列表
  useEffect(() => {
    fetchPlanList();
  }, []);

  const handleAddPlanModalClose = () => {
    setAddPlanModalVisible(false);
    setEditData(null);
  };

  const handleSearch = (value: string) => {
    fetchPlanList(value);
  };

  const handleRefresh = () => {
    setSearchInputValue('');
    fetchPlanList();
  };

  const handleAddPlan = () => {
    setEditData(null);
    setAddPlanModalVisible(true);
  };

  // 编辑计划
  const handleEditPlan = (plan: any) => {
    setEditData(plan.configId);
    setAddPlanModalVisible(true);
  };

  // 删除计划
  const handleDeletePlan = (plan: any) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除随访计划"${plan.planName}"吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          const response = await deleteFollowUpPlan({ id: plan.configId });
          if (response.resultCode === '0') {
            message.success('删除成功');
            fetchPlanList(searchInputValue);
          } else {
            message.error(response.resultMsg || '删除失败');
          }
        } catch (error) {
          message.error('删除失败');
          console.error('删除计划失败:', error);
        }
      },
    });
  };

  // 启用/停用计划
  const handleTogglePlanStatus = (plan: any) => {
    const newStatus = plan.currentStatus === '1' ? '2' : '1';
    const actionText = newStatus === '1' ? '启用' : '停用';

    Modal.confirm({
      title: `确认${actionText}`,
      content: `确定要${actionText}随访计划"${plan.planName}"吗？`,
      okText: '确认',
      cancelText: '取消',
      maskClosable: false,

      onOk: async () => {
        try {
          const response = await toggleFollowUpPlanStatus({
            configId: plan.configId,
            currentStatus: newStatus,
          });

          if (response.resultCode === '0') {
            message.success(`${actionText}成功`);
            fetchPlanList(searchInputValue);
          } else {
            message.error(response.resultMsg || '操作失败');
          }
        } catch (error) {
          message.error('操作失败');
          console.error('切换计划状态失败:', error);
        }
      },
    });
  };

  // 查看问卷详情
  const handleViewQuestionnaire = (questionnaireId: string) => {
    setSelectedQuestionnaireId(questionnaireId);
    setQuestionDetailOpen(true);
  };

  return (
    <div className="follow-up-plan-page">
      <div className="follow-up-search">
        <Search
          addonBefore="计划名称"
          placeholder="请输入计划名称进行搜索"
          allowClear
          onSearch={handleSearch}
          size="large"
          value={searchInputValue}
          onChange={e => {
            // 只更新输入框的值，不触发搜索
            setSearchInputValue(e.target.value);
          }}
        />

        <span className="reload-icon" onClick={handleRefresh}>
          <ReloadOutlined />
        </span>
        <Button size="large" type="default" onClick={handleAddPlan}>
          新增计划
        </Button>
      </div>

      <div
        className={`follow-up-plan-list ${planList.length === 0 ? 'no-data' : ''}`}
      >
        <Spin spinning={loading} tip="加载中...">
          {planList.length > 0 ? (
            planList.map(plan => (
              <div key={plan.configId} className="follow-up-plan-item">
                <div className="plan-item-header">
                  <div className="plan-item-header-title">{plan.deptName}</div>
                  <div
                    className={`plan-item-header-state ${plan.currentStatus === '1' ? '' : 'red'}`}
                  >
                    {plan.currentStatus === '1' ? '启用中' : '已停用'}
                  </div>
                </div>
                <div className="plan-item-title">{plan.planName}</div>
                <div className="plan-item-info">
                  <div className="plan-item-info-time">2025-08-09</div>
                  <div className="plan-item-info-user">{plan.staffName}</div>
                </div>
                <div className="plan-item-card-list">
                  <div className="plan-item-card">
                    <div className="plan-item-card-title">
                      <span>问诊信息</span>
                      <span>{plan.questionList?.length || 0}</span>
                    </div>
                    <div className="plan-item-card-content">
                      {plan.questionList?.map((item: any) => (
                        <div
                          onClick={() => {
                            if (item.effective === 0) {
                              return;
                            }
                            handleViewQuestionnaire(item.itemId);
                          }}
                          key={item.taskId}
                          className={`plan-item-card-item ${item.effective === 1 ? '' : 'red'}`}
                        >
                          <span>{item.taskName}</span>
                          {item.effective === 1 && (
                            <span>
                              <EyeOutlined style={{ color: '#163A8F' }} />
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="plan-item-card">
                    <div className="plan-item-card-title">
                      <span>检测项目</span>
                      <span>{plan.checkList?.length || 0}</span>
                    </div>
                    <div className="plan-item-card-content plan-item-card-item-text">
                      {plan.checkList?.map((item: any, index: number) => (
                        <span key={item.taskId}>
                          {item.taskName +
                            (index < plan.checkList.length - 1 ? '、' : '')}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="plan-item-card-btns">
                  <div
                    className="plan-item-card-btn"
                    onClick={() => handleTogglePlanStatus(plan)}
                  >
                    {plan.currentStatus === '1' ? '停用' : '启用'}
                  </div>
                  {plan.currentStatus !== '1' && (
                    <div
                      className="plan-item-card-btn"
                      onClick={() => handleEditPlan(plan)}
                    >
                      编辑
                    </div>
                  )}
                  {plan.currentStatus !== '1' && (
                    <div
                      className="plan-item-card-btn"
                      onClick={() => handleDeletePlan(plan)}
                    >
                      删除
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <Empty description="暂无数据" />
          )}
        </Spin>
      </div>
      {addPlanModalVisible && (
        <AddPlanModal
          open={addPlanModalVisible}
          onCancel={handleAddPlanModalClose}
          configId={editData}
          onSuccess={() => {
            fetchPlanList(searchInputValue);
          }}
        />
      )}

      {/* QuestionDetail弹窗 */}
      {questionDetailOpen && (
        <QuestionDetail
          open={questionDetailOpen}
          onCancel={() => setQuestionDetailOpen(false)}
          questionnaireId={selectedQuestionnaireId}
        />
      )}
    </div>
  );
};

export default FollowUpPlan;
