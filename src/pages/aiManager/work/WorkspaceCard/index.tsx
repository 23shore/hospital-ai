// 智能体卡片
import './index.less';

import React from 'react';
import { timeFormat } from '@/utils/common';
import PureTag from '../../components/PureTag';
import { Tooltip } from 'antd';

// 0-待审核 1-已开通 2-已拒绝 3-已取消 4-已过期
const applyStatusMap: (applyStatus: string) => {
  text: string;
  type: 'success' | 'error' | 'warning' | 'primary' | 'disabled';
} = (applyStatus: string) => {
  switch (applyStatus) {
    case '1':
      return {
        text: '已开通',
        type: 'primary',
      };
    case '2':
      return {
        text: '已拒绝',
        type: 'error',
      };
    case '3':
      return {
        text: '已取消',
        type: 'disabled',
      };
    case '4':
      return {
        text: '已过期',
        type: 'warning',
      };
    case '0':
    default:
      return {
        text: '待审核',
        type: 'success',
      };
  }
};

export default function WorkspaceCard(props: {
  data: any;
  onView?: () => void;
  onDetail?: () => void;
  onReapply?: () => void;
  onCancel?: () => void;
}) {
  const { data, onView, onDetail, onReapply, onCancel } = props;
  return (
    <div className="workspace-card-wrap">
      <div className="workspace-card-header">
        <div className="workspace-card-header-left">
          <PureTag {...applyStatusMap(data?.applyStatus)} />
          <span className="workspace-card-header-text">{data?.agentName}</span>
        </div>
        <div className="workspace-card-header-right">
          {data?.applyStatus === '1' && <span onClick={onView}>接入信息</span>}
          {data?.applyStatus !== '1' && <span onClick={onDetail}>查看详情</span>}
          {data?.applyStatus === '0' && <span onClick={onCancel}>取消申请</span>}
          {(data?.applyStatus === '2' || data?.applyStatus === '3' || data?.applyStatus === '4') && (
            <span onClick={onReapply}>重新申请</span>
          )}
        </div>
      </div>
      <div className="workspace-card-content">
        <span>申请日期：{timeFormat(data?.applyTime, 'date')}</span>
        <span>有效期至：{timeFormat(data?.applyStatus === '4' ? data?.delTime : data?.validEndTime, 'date')}</span>
        <span>调用次数：{data?.useNum || 0}</span>
      </div>
      {data?.applyStatus === '0' && (
        <div className="workspace-card-refuse" style={{ color: '#D35905' }}>
          预计审核时间1-3个工作日
        </div>
      )}
      {data?.applyStatus === '2' && !!data?.rejectReason && (
        <Tooltip placement="topLeft" title={data?.rejectReason}>
          <div className="workspace-card-refuse">拒绝原因：{data?.rejectReason}</div>
        </Tooltip>
      )}
    </div>
  );
}
