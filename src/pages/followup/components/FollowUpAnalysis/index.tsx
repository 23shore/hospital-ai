import "./index.less";
import React, { useState, useEffect } from "react";
import { countPad } from "@/services/followup";
import { useLoginContext } from "@/layouts/FollowUpLayout";

interface CountData {
  total: number;
  complete: number;
  todayTotal: number;
  todayComplete: number;
  deptName?: string;
}

interface FollowUpAnalysisProps {
  refreshTrigger?: number; // 刷新触发器，当值变化时重新获取数据
}

export default function FollowUpAnalysis({ refreshTrigger }: FollowUpAnalysisProps) {
  const { isLoggedIn, loginLoading } = useLoginContext();
  const [countData, setCountData] = useState<CountData>({
    total: 0,
    complete: 0,
    todayTotal: 0,
    todayComplete: 0,
  });


  // 获取统计数据
  const fetchCountData = async () => {
    // 检查登录状态
    if (!isLoggedIn) {
      console.warn('用户未登录，无法获取统计数据');
      return;
    }

    try {
      const response = await countPad();
      
      // 适配新的返回格式：resultCode: "0" 表示成功
      if (response.resultCode === "0" && response.resultObject) {
        setCountData(response.resultObject);
      } else {
        console.error('获取统计数据失败:', response.resultMsg);
        // 不显示错误提示，避免干扰用户体验
      }
    } catch (error) {
      console.error('获取统计数据异常:', error);
      // 不显示错误提示，保持静默处理
    }
  };

  // 登录成功后获取统计数据
  useEffect(() => {
    if (isLoggedIn && !loginLoading) {
      fetchCountData();
    }
  }, [isLoggedIn, loginLoading]);

  // 当 refreshTrigger 变化时重新获取数据
  useEffect(() => {
    if (isLoggedIn && !loginLoading && refreshTrigger !== undefined) {
      fetchCountData();
    }
  }, [refreshTrigger, isLoggedIn, loginLoading]);

  // 计算今日未完成随访人数
  const todayUncomplete = countData.todayTotal - countData.todayComplete;

  return (
    <div className="follow-up-analysis">
     
        <div className="follow-up-analysis-left">
          <div className="follow-up-analysis-left-item line">{countData?.deptName || ''}</div>
          <div className="follow-up-analysis-left-item">
            <div className="follow-up-analysis-left-item-num">{countData.total}</div>
            <div className="follow-up-analysis-left-item-title">患者总数</div>
          </div>
          <div className="follow-up-analysis-left-item">
            <div className="follow-up-analysis-left-item-num">{countData.complete}</div>
            <div className="follow-up-analysis-left-item-title">随访人数</div>
          </div>
        </div>
        <div className="follow-up-analysis-right">
          <div className="follow-up-analysis-right-item line">
            <div className="follow-up-analysis-right-item-num">{countData.todayTotal}</div>
            <div className="follow-up-analysis-right-item-title">今日新增数</div>
          </div>
          <div className="follow-up-analysis-right-item line">
            <div className="follow-up-analysis-right-item-num">{countData.todayComplete}</div>
            <div className="follow-up-analysis-right-item-title">
              今日完成随访人数
            </div>
          </div>
          <div className="follow-up-analysis-right-item">
            <div className="follow-up-analysis-right-item-num">{todayUncomplete}</div>
            <div className="follow-up-analysis-right-item-title">
              今日未完成随访人数
            </div>
          </div>
        </div>
     
    </div>
  );
}
