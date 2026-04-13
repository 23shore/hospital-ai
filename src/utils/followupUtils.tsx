/* eslint-disable global-require */
import React, { useState } from 'react';
import { message, Modal } from 'antd';
import { history } from 'umi';
import { complete } from '@/services/followup';
import { hasNextRoute, getNextRouteByTaskType } from '@/constants/routes';

// 完成操作的参数接口
export interface CompleteParams {
  planId: string;
  personId: string;
  startDate: string;
  completeLoading: boolean;
  setCompleteLoading: (loading: boolean) => void;
}

// 公共的完成处理方法
export const handleComplete = async (params: CompleteParams) => {
  const { planId, personId, startDate, completeLoading, setCompleteLoading } = params;

  if (hasNextRoute()) {
    const nextRoute = getNextRouteByTaskType('forward');
    if (nextRoute) history.replace(nextRoute);
    return;
  }

  if (completeLoading) return; // 防抖：如果正在处理中，直接返回

  try {
    setCompleteLoading(true);

    // 调用完成随访计划接口
    const response = await complete({
      planId,
      personId,
    });

    if (response.resultCode === '0') {
      message.success('随访任务完成');

      // 跳转到完成提示页面
      history.replace(`/followup/tip?personId=${personId}&planId=${planId}&startDate=${startDate}`);
    } else if (response.resultCode === '-2') {
      // 从sessionStorage中获取instId
      const taskListStr = sessionStorage.getItem('followup_taskList') || '';
      const taskList = JSON.parse(taskListStr) || [];
      const instId = taskList.find((item: any) => item.taskType === '5')?.instId || '';

      // message.error(response.resultMsg || '随访计划完成失败');
      history.replace(`/followup/tongue?personId=${personId}&planId=${planId}&startDate=${startDate}&instId=${instId}`);
    } else {
      message.error(response.resultMsg || '随访计划完成失败');
    }
  } catch (error) {
    console.error('随访计划完成异常:', error);
    message.error('随访计划完成异常，请重试');
  } finally {
    setCompleteLoading(false);
  }
};

// 创建完成按钮的Hook
export const useCompleteHandler = (planId: string, personId: string, startDate: string) => {
  const [completeLoading, setCompleteLoading] = useState(false);

  const handleCompleteAction = () => {
    handleComplete({
      planId,
      personId,
      startDate,
      completeLoading,
      setCompleteLoading,
    });
  };

  return {
    completeLoading,
    handleCompleteAction,
  };
};

// 完成加载Modal组件
export const CompleteLoadingModal: React.FC<{ visible: boolean }> = ({ visible }) => {
  return (
    <Modal open={visible} onCancel={() => {}} closable={false} footer={null} maskClosable={false} width={380} zIndex={100000}>
      <div className="complete-loading">
        <div
          className="complete-loading-content"
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <img style={{ width: '220px' }} src={require('@/assets/image/followup/loading.gif')} alt="" />
        </div>
        <div className="complete-loading-content-text" style={{ textAlign: 'center', fontSize: '15px', color: '#9e9e9e' }}>
          分析报告生成中，请耐心等待
        </div>
      </div>
    </Modal>
  );
};
