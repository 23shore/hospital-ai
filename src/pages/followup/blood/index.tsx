import React, { useState, useEffect } from 'react';
import { Button, message } from 'antd';
import './index.less';
import { getNextRouteByTaskType, hasNextRoute } from '@/constants/routes';
import { history, useSearchParams } from 'umi';
import vConsoleManager from '@/utils/vconsole';
import {
  submitTaskByPad,
  complete,
  getFollowInstByInstId,
} from '@/services/followup';

const Blood = () => {
  const [searchParams] = useSearchParams();
  const instId = searchParams.get('instId') || '';
  const personId = searchParams.get('personId') || '';
  const planId = searchParams.get('planId') || '';
  const startDate = searchParams.get('startDate') || '';

  const [isMeasuring, setIsMeasuring] = useState(false);
  const [status, setStatus] = useState<string>('completed');
  const [realTimeValue, setRealTimeValue] = useState<number | null>(null);
  const [measurementData, setMeasurementData] = useState<any>(null);

  const [completeLoading, setCompleteLoading] = useState(false);

  // 测量状态回调
  const onBloodPressureMeasurementStatus = (jsonData: any) => {
    console.log('血压测量状态:', jsonData);
    try {
      const data =
        typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;

      switch (data.status) {
        case 'realtime':
          setStatus('measuring');
          setRealTimeValue(data.value);
          break;
        case 'completed':
          setStatus('completed');
          setIsMeasuring(false);
          break;

        default:
          console.log('未知状态:', data.status);
      }
    } catch (error) {
      console.error('解析测量状态数据失败:', error);
    }
  };

  // 测量结果回调
  const onBloodPressureMeasurementResult = async (jsonData: any) => {
    console.log('血压测量结果:', jsonData);
    try {
      const data =
        typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;

      // 根据实际返回的数据格式处理
      if (data.status === 'completed') {
        setMeasurementData({
          sbp: data.sbp, // 收缩压
          dbp: data.dbp, // 舒张压
          heartRate: data.heartRate, // 心率
          deviceType: data.deviceType,
          measureTime: data.measureDatetime,
          result: data.result,
        });
        setStatus('completed');
        setIsMeasuring(false);
        setRealTimeValue(null);

        const response = await submitTaskByPad({
          instId,
          taskResult: jsonData,
          taskParam: '',
        });

        if (response.resultCode === '0') {
          message.success('血压数据保存成功');
        } else {
          console.error('血压任务提交失败:', response.resultMsg);
          message.error(response.resultMsg || '血压数据保存失败');
        }
      } else {
        message.error('测量结果格式错误');
      }
    } catch (error) {
      console.error('解析测量结果数据失败:', error);
      message.error('解析测量结果失败');
    }
  };

  const startMeasurement = () => {
    if (isMeasuring) {
      message.warning('正在测量中，请稍候...');
      return;
    }

    try {
      // 调用Android方法开始血压测量
      if (typeof window !== 'undefined' && (window as any).Android) {
        (window as any).Android.startBloodPressureMeasurement(
          '{"deviceType":"HK"}'
        );
        setIsMeasuring(true);
        message.info('开始测量血压...');
      } else {
        message.error('Android环境不可用');
      }
    } catch (error) {
      console.error('调用Android方法失败:', error);
      message.error('启动测量失败' + JSON.stringify(error));
    }
  };

  const onBack = () => {
    const nextRoute = getNextRouteByTaskType('backward');
    if (nextRoute) history.replace(nextRoute);
  };

  // 处理完成操作
  const onNext = async () => {
    if (!measurementData?.sbp) {
      return;
    }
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
        planId: planId,
        personId: personId,
      });

      if (response.resultCode === '0') {
        message.success('随访任务完成');

        // 跳转到完成提示页面
        history.replace(
          `/followup/tip?personId=${personId}&planId=${planId}&startDate=${startDate}`
        );
      } else {
        console.error('随访计划完成失败:', response.resultMsg);
        message.error(response.resultMsg || '随访计划完成失败');
      }
    } catch (error) {
      console.error('随访计划完成异常:', error);
      message.error('随访计划完成异常，请重试');
    } finally {
      setCompleteLoading(false);
    }
  };

  useEffect(() => {
    // 初始化VConsole
    const vConsoleInstance = vConsoleManager.init();
    console.log('血压测量数据', instId);
    const fetchInstanceData = async () => {
      message.open({
        key: 'fetchInstanceData',
        type: 'loading',
        content: '加载血压数据中...',
      });
      const response = await getFollowInstByInstId({ id: instId });
      console.log('血压测量数据3', response);
      if (response.resultCode === '0' && response.resultObject) {
        const { taskResult } = response.resultObject;
        setMeasurementData(JSON.parse(taskResult));
        message.destroy('fetchInstanceData');
      }
    };
    fetchInstanceData();

    // 挂载全局回调函数供Android调用
    if (typeof window !== 'undefined') {
      (window as any).onBloodPressureMeasurementStatus =
        onBloodPressureMeasurementStatus;
      (window as any).onBloodPressureMeasurementResult =
        onBloodPressureMeasurementResult;
    }

    return () => {
      // 清理全局回调函数
      if (typeof window !== 'undefined') {
        delete (window as any).onBloodPressureMeasurementStatus;
        delete (window as any).onBloodPressureMeasurementResult;
      }
      if (vConsoleInstance) {
        vConsoleManager.destroy();
      }
    };
  }, []);

  return (
    <div className="blood-page">
      <div className="blood-page-wrap">
        <div className="blood-page-left">
          <div className="blood-page-left-top">
            <div className="left-top-head">
              最近一次测量：
              {measurementData
                ? measurementData.measureTime || '刚刚测量'
                : '暂无数据'}
            </div>
            <div className="left-top-result">{measurementData?.result}</div>
            <div className="left-top-cards">
              <div className="left-top-card">
                <div className="left-top-card-title">收缩压</div>
                <div className="left-top-card-value">
                  <span>{measurementData?.sbp || '--'}</span>mmHg
                </div>
              </div>
              <div className="left-top-card">
                <div className="left-top-card-title">舒张压</div>
                <div className="left-top-card-value">
                  <span>{measurementData?.dbp || '--'}</span>mmHg
                </div>
              </div>
              <div className="left-top-card">
                <div className="left-top-card-title">心率</div>
                <div className="left-top-card-value">
                  <span>{measurementData?.heartRate || '--'}</span>次/分
                </div>
              </div>
            </div>
          </div>
          <div className="blood-page-left-bottom">
            {status === 'completed' ? (
              <div className="left-bottom-content">
                <div className="blood-page-title">血压测量步骤</div>
                <div className="blood-page-steps">
                  <div className="blood-page-step">
                    <div className="blood-page-step-title">
                      步骤一：佩戴血压计
                    </div>
                    <div className="blood-page-step-content">
                      开始前宜静坐5分钟，将血压计臂带套在上臂，气嘴位于胳膊内侧，并指向小臂
                    </div>
                    <div className="blood-page-step-img">
                      <img
                        src={require('@/assets/image/followup/blood1.png')}
                        alt=""
                      />
                    </div>
                  </div>

                  <div className="blood-page-step">
                    <div className="blood-page-step-title">
                      步骤二：开始测量
                    </div>
                    <div className="blood-page-step-content">
                      端正坐姿，放松心情，点击屏幕下方&quot;开始测量&quot;按钮后，血压计开始测量
                    </div>
                    <div className="blood-page-step-img">
                      <img
                        src={require('@/assets/image/followup/blood2.png')}
                        alt=""
                      />
                    </div>
                  </div>
                </div>
                <div className="left-bottom-footer">
                  <div
                    className={`blood-page-btn ${isMeasuring ? 'measuring' : ''}`}
                    onClick={startMeasurement}
                  >
                    {measurementData?.sbp ? '重新测量' : '开始测量'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="left-bottom-content">
                <div className="blood-value">
                  {realTimeValue ? `${realTimeValue}` : '0'}
                </div>
                <div className="blood-tips">
                  提示：测量已开始，请保持安静端坐，等待3-5秒
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="blood-page-right">
          <div className="blood-page-right-wrap">
            <img
              src={require('@/assets/image/followup/pic_tip_bp_1.png')}
              alt=""
            />
          </div>
        </div>
      </div>

      <div className="blood-page-footer">
        <div
          className="blood-page-footer-btn"
          onClick={onBack}
          style={{ opacity: hasNextRoute('backward') ? 1 : 0.5 }}
        >
          上一步
        </div>
        <Button
          className={`blood-page-footer-btn ${!measurementData?.sbp ? 'disabled' : ''}`}
          onClick={onNext}
          disabled={!measurementData?.sbp}
        >
          {hasNextRoute('forward') ? '下一步' : '完成'}
        </Button>
      </div>
    </div>
  );
};

export default Blood;
