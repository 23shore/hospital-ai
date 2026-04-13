import React, { useEffect, useState } from 'react';
import './index.less';
import Icon from '@ant-design/icons';
import { Radio, message, Button, Modal } from 'antd';
import { submitTaskByPad, getFollowInstByInstId } from '@/services/followup';
import { useSearchParams, history } from 'umi';
import vConsoleManager from '@/utils/vconsole';

import { hasNextRoute, getNextRouteByTaskType } from '@/constants/routes';
import { useCompleteHandler, CompleteLoadingModal } from '@/utils/followupUtils';
// 使用全局定义的Android接口类型

const HeartSvg = () => (
  <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 1024 1024">
    <title>heart icon</title>
    <path d="M923 283.6c-13.4-31.1-32.6-58.9-56.9-82.8-24.3-23.8-52.5-42.4-84-55.5-32.5-13.5-66.9-20.3-102.4-20.3-49.3 0-97.4 13.5-139.2 39-10 6.1-19.5 12.8-28.5 20.1-9-7.3-18.5-14-28.5-20.1-41.8-25.5-89.9-39-139.2-39-35.5 0-69.9 6.8-102.4 20.3-31.4 13-59.7 31.7-84 55.5-24.4 23.9-43.5 51.7-56.9 82.8-13.9 32.3-21 66.6-21 101.9 0 33.3 6.8 68 20.3 103.3 11.3 29.5 27.5 60.1 48.2 91 32.8 48.9 77.9 99.9 133.9 151.6 92.8 85.7 184.7 144.9 188.6 147.3l23.7 15.2c10.5 6.7 24 6.7 34.5 0l23.7-15.2c3.9-2.5 95.7-61.6 188.6-147.3 56-51.7 101.1-102.7 133.9-151.6 20.7-30.9 37-61.5 48.2-91 13.5-35.3 20.3-70 20.3-103.3 0.1-35.3-7-69.6-20.9-101.9z" />
  </svg>
);

export default function Heart() {
  const [searchParams] = useSearchParams();
  const personId = searchParams.get('personId') || '';
  const planId = searchParams.get('planId') || '';
  const startDate = searchParams.get('startDate') || '';
  const instId = searchParams.get('instId') || '';
  // const tongueInstId = searchParams.get("tongueInstId") || "";

  // 消息API
  const [messageApi, contextHolder] = message.useMessage();

  // 心电测量结果状态
  const [ecgResult, setEcgResult] = useState<any>(null);

  // 使用公共的完成处理Hook
  const { completeLoading, handleCompleteAction } = useCompleteHandler(planId, personId, startDate);

  // 测量时间状态
  const [selectedMinute, setSelectedMinute] = useState(0.5);

  // 测量模式状态 (1: 模拟指体导联, 2: 指体导联, 3: 简易指体导联)
  const [selectedMode, setSelectedMode] = useState(3);

  // 倒计时状态
  const [countdown, setCountdown] = useState(3);

  const [autoCompleteLoading, setAutoCompleteLoading] = useState(false);

  // 处理安卓端发送的心电数据
  const handleEcgDataReceived = async (data: any) => {
    console.log('收到安卓端心电数据:', data);

    try {
      if (data) {
        let ecgData;

        // 如果data是字符串，需要解析；如果已经是对象，直接使用
        if (typeof data === 'string') {
          ecgData = JSON.parse(data);
        } else {
          ecgData = data;
        }

        console.log('解析后的心电数据:', {
          measureTime: ecgData.measureTime,
          resultDescription: ecgData.resultDescription,
          measureDuration: ecgData.measureDuration,
          heartRate: ecgData.heartRate,
          qrsWidth: ecgData.qrsWidth,
          qtInterval: ecgData.qtInterval,
          prInterval: ecgData.prInterval,
          stHeight: ecgData.stHeight,
        });

        // 保存心电测量结果
        setEcgResult(ecgData);

        if (!ecgData.heartRate || ecgData.heartRate <= 0) {
          message.warning('心电数据异常，请重新测量');
          return;
        }

        setAutoCompleteLoading(true);

        // 提交心电任务（data本身就是JSON字符串，直接使用）
        try {
          const taskResultJson = typeof data === 'string' ? data : JSON.stringify(data);
          const response = await submitTaskByPad({
            instId: instId,
            taskResult: taskResultJson,
            taskParam: '',
          });

          if (response.resultCode === '0') {
            message.success('心电数据保存成功');
            // 3s后自动完成，给一个倒计时提示
            let currentCountdown = 3;
            setCountdown(currentCountdown);

            const loadingKey = 'autoComplete';
            messageApi.open({
              key: loadingKey,
              type: 'loading',
              content: `心电数据保存成功，${currentCountdown}秒后自动跳转...`,
              duration: 0, // 不自动关闭
            });

            const timer = setInterval(() => {
              currentCountdown -= 1;
              setCountdown(currentCountdown);
             
              if (currentCountdown > 0) {
                messageApi.open({
                  key: loadingKey,
                  type: 'loading',
                  content: `心电数据保存成功，${currentCountdown}秒后自动跳转...`,
                  duration: 0,
                });
              } else {
                clearInterval(timer);
                messageApi.destroy(loadingKey);
                handleCompleteAction();
              }
            }, 1000);
          } else {
            console.error('心电任务提交失败:', response.resultMsg);
            message.error(response.resultMsg || '心电数据保存失败');
          }
        } catch (error) {
          console.error('心电任务提交异常:', error);
          message.error('心电数据保存异常');
        }

        // TODO: 根据实际需求处理心电数据
        // 可以使用解析后的数据更新UI显示：
        // - 更新心率显示: ecgData.HeartRate
        // - 更新测量时间: ecgData.measureTime
        // - 更新结论: ecgData.resultDescription
        // - 更新各项指标: qrsWidth, qtInterval, prInterval, stHeight等
      } else {
        console.warn('接收到的心电数据为空:', data);
      }
    } catch (error) {
      console.error('处理心电数据时发生错误:', error);
      message.error('心电数据解析失败');
    }
  };

  // 查询实例数据
  const fetchInstanceData = async () => {
    const key = 'fetchInstanceData';

    try {
      messageApi.open({
        key,
        type: 'loading',
        content: '加载心电数据中...',
      });

      const response = await getFollowInstByInstId({ id: instId });

      if (response.resultCode === '0' && response.resultObject) {
        const data = response.resultObject;
        console.log('查询到心电实例数据:', data);

        // 如果已有心电数据，解析并设置状态
        if (data.taskResult) {
          try {
            const ecgData = JSON.parse(data.taskResult);
            setEcgResult(ecgData);
            console.log('心电历史数据:', ecgData);

            messageApi.open({
              key,
              type: 'success',
              content: '心电数据加载成功',
              duration: 2,
            });
          } catch (error) {
            console.error('解析心电历史数据失败:', error);
            messageApi.open({
              key,
              type: 'error',
              content: '心电数据解析失败',
              duration: 2,
            });
          }
        } else {
          messageApi.destroy(key);
        }
      } else {
        messageApi.open({
          key,
          type: 'error',
          content: '心电数据加载失败',
          duration: 2,
        });
      }
    } catch (error) {
      console.error('查询心电实例数据失败:', error);
      messageApi.open({
        key,
        type: 'error',
        content: '心电数据加载异常',
        duration: 2,
      });
    }
  };

  // 处理上一步返回
  const handlePrevStep = () => {
    // history.back();
    // 跳转心电页面
    // 跳转舌象
    // history.replace(
    //   `/followup/tongue?personId=${personId}&planId=${planId}&startDate=${startDate || dayjs().format("YYYY-MM-DD")}&instId=${tongueInstId}`
    // );
    const nextRoute = getNextRouteByTaskType('backward');
    if (nextRoute) history.replace(nextRoute);
  };

  // 处理完成操作
  const handleComplete = () => {
    if (!ecgResult?.heartRate) {
      return;
    }
    handleCompleteAction();
  };

  useEffect(() => {
    // 初始化VConsole
    const vConsoleInstance = vConsoleManager.init();

    // 查询当前实例是否已有数据
    if (instId) {
      fetchInstanceData();
    }

    // 挂载全局方法供安卓端调用
    window.onEcgDataReceived = handleEcgDataReceived;
    console.log('✅ 全局方法 onEcgDataReceived 已挂载');

    return () => {
      if (window.onEcgDataReceived) {
        delete window.onEcgDataReceived;
        console.log('🗑️ 全局方法 onEcgDataReceived 已清理');
      }
      if (vConsoleInstance) {
        vConsoleManager.destroy();
      }
    };
  }, []);

  return (
    <div className="heart-page">
      {contextHolder}
      <CompleteLoadingModal visible={completeLoading} />
      <div className="heart-page-wrap">
        <div className="heart-page-left">
          <div className="heart-page-left-top">
            <div className="left-top-head">最近一次测量：{ecgResult?.measureTime || '暂无数据'}</div>
            <div className="heart-page-left-bottom heart-table">
              <div className="heart-table-left">
                <div className="table-left-head">检测持续时间：{ecgResult?.measureDuration || '00:00:00'}</div>
                <div className="table-left-content">
                  <div className="table-left-content-item" style={{ flex: 'none', padding: '0 20px' }}>
                    <div className="table-left-content-item-label">
                      <Icon style={{ color: '#EA4646' }} component={HeartSvg} /> 心率
                    </div>
                    <div
                      className="table-left-content-item-value"
                      style={{
                        fontSize: '18px',
                        fontWeight: 600,
                        color: '#EA4646',
                      }}
                    >
                      {ecgResult?.heartRate || ''}
                    </div>
                  </div>

                  <div className="table-left-content-item">
                    <div className="table-left-content-item-row">
                      <div className="table-left-content-item-label">QRS宽度</div>
                      <div className="table-left-content-item-value">{ecgResult?.qrsWidth || ''}ms</div>
                    </div>

                    <div className="table-left-content-item-row">
                      <div className="table-left-content-item-label">ST高度</div>
                      <div className="table-left-content-item-value">{ecgResult?.stHeight}mV</div>
                    </div>
                  </div>

                  <div className="table-left-content-item">
                    <div className="table-left-content-item-row">
                      <div className="table-left-content-item-label">QT间期</div>
                      <div className="table-left-content-item-value">{ecgResult?.qtInterval || ''}ms</div>
                    </div>

                    <div className="table-left-content-item-row">
                      <div className="table-left-content-item-label">PR间期</div>
                      <div className="table-left-content-item-value">{ecgResult?.prInterval || ''}ms</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="heart-table-right">
                <div className="table-right-head">结论：</div>
                <div className="heart-table-right-content">{ecgResult?.resultDescription || ''}</div>
              </div>
            </div>
          </div>
          <div className="heart-page-left-bottom" style={{ padding: '16px' }}>
            <div className="left-bottom-content">
              <div className="heart-page-title">请选择测量时间</div>
              <div className="heart-page-radio">
                <Radio.Group
                  block
                  value={selectedMinute}
                  onChange={e => setSelectedMinute(e.target.value)}
                  options={[
                    { label: '30秒', value: 0.5 },
                    { label: '1分钟', value: 1 },
                    { label: '5分钟', value: 5 },
                    { label: '10分钟', value: 10 },
                    { label: '手动', value: -1 },
                  ]}
                />
              </div>

              <div className="heart-page-title">请选择测量模式</div>
              <div className="heart-page-imgs">
                <div className="heart-radio-img" onClick={() => setSelectedMode(2)}>
                  <img
                    src={require(`@/assets/image/followup/pic_radio_zhitidaolian_hk_c_${selectedMode === 2 ? 'on' : 'off'}.png`)}
                    alt="指体导联"
                  />
                </div>
                <div className="heart-radio-img" onClick={() => setSelectedMode(1)}>
                  <img
                    src={require(
                      `@/assets/image/followup/pic_radio_monizhitidaolian_hk_c_${selectedMode === 1 ? 'on' : 'off'}.png`
                    )}
                    alt="模拟指体导联"
                  />
                </div>
                <div className="heart-radio-img" onClick={() => setSelectedMode(3)}>
                  <img
                    src={require(
                      `@/assets/image/followup/pic_radio_jianyizhitidaolian_hk_c_${selectedMode === 3 ? 'on' : 'off'}.png`
                    )}
                    alt="简易指体导联"
                  />
                </div>
              </div>

              <div className="heart-page-footer">
                <div
                  className="heart-page-btn"
                  onClick={() => {
                    const params = JSON.stringify({
                      mode: selectedMode,
                      minute: selectedMinute,
                    });
                    window?.Android?.navigateToFunction('ECG4', '心电', params);
                  }}
                >
                  {ecgResult ? '重新测量' : '开始测量'}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="heart-page-right">
          <img src={require('@/assets/image/followup/pic_tip_ecg_2_hk_c.png')} alt="" />
        </div>
      </div>
      <div className="heart-page-footer">
        <div className="heart-page-footer-btn" onClick={handlePrevStep}>
          上一步
        </div>
        <Button
          className={`heart-page-footer-btn ${!ecgResult?.heartRate || autoCompleteLoading ? 'disabled' : ''}`}
          onClick={handleComplete}
          loading={completeLoading || autoCompleteLoading}
          disabled={autoCompleteLoading}
        >
          {hasNextRoute() ? '下一步' : '完成'}
        </Button>
      </div>

      <Modal open={completeLoading} onCancel={() => {}} closable={false} footer={null} maskClosable={false} width={380}>
        <div className="heart-page-loading">
          <div className="heart-page-loading-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img style={{ width: '220px' }} src={require('@/assets/image/followup/loading.gif')} alt="" />
          </div>
          <div className="heart-page-loading-content-text" style={{ textAlign: 'center', fontSize: '15px', color: '#9e9e9e' }}>
            分析报告生成中，请耐心等待
          </div>
        </div>
      </Modal>
    </div>
  );
}
