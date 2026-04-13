import { useEffect, useState } from 'react';
import { Button, message } from 'antd';
import './index.less';
import RuleLine from '@/components/RuleLine';
import { getNextRouteByTaskType, hasNextRoute } from '@/constants/routes';
import { history, useSearchParams } from 'umi';
import { submitTaskByPad, getFollowInstByInstId } from '@/services/followup';
import vConsoleManager from '@/utils/vconsole';
import {
  useCompleteHandler,
  CompleteLoadingModal,
} from '@/utils/followupUtils';

const Fat = () => {
  const person = JSON.parse(sessionStorage.getItem('followup_person') || '{}');

  const [searchParams] = useSearchParams();
  const instId = searchParams.get('instId') || '';
  const personId = searchParams.get('personId') || '';
  const planId = searchParams.get('planId') || '';
  const startDate = searchParams.get('startDate') || '';

  // 状态管理
  const [age, setAge] = useState(person.age);
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(60);
  const [step, setStep] = useState(1);
  const [fatResult, setFatResult] = useState<any>({});

  // 消息API
  const [messageApi, contextHolder] = message.useMessage();

  // 使用公共的完成处理Hook
  const { completeLoading, handleCompleteAction } = useCompleteHandler(
    planId,
    personId,
    startDate
  );

  // 处理年龄变化
  const handleAgeChange = (data: { value: number }) => {
    setAge(data.value);
    sessionStorage.setItem('followup_age', data.value.toString());
  };

  // 处理身高变化
  const handleHeightChange = (data: { value: number }) => {
    setHeight(data.value);
  };

  // 处理体重变化
  const handleWeightChange = (data: { value: number }) => {
    setWeight(data.value);
  };

  // 开始体脂测量
  const startFatMeasurement = () => {
    const sex = person.sex === '1' ? '男' : '女';

    // 显示测量开始消息
    const key = 'fatMeasurement';
    messageApi.open({
      key,
      type: 'loading',
      content: '正在测量中，请稍候...',
      duration: 0,
    });

    // 延迟10秒开始测量
    setTimeout(() => {
      const params = {
        deviceType: 'HK',
        age,
        height,
        weight,
        sex,
      };

      // 调用Android方法开始测量
      if (window.Android && window.Android.startHeightFatMeasurement) {
        window.Android.startHeightFatMeasurement(JSON.stringify(params));
      } else {
        console.log('Android方法不可用，模拟测量结果');
      }
    }, 0);
  };

  // 处理测量结果回调
  const handleMeasurementResult = (result: string) => {
    const parsedResult = JSON.parse(result);
    // 将当前页面状态的age补充到result中
    const resultWithAge = {
      ...parsedResult,
      age: sessionStorage.getItem('followup_age'),
    };
    setFatResult(resultWithAge);
    messageApi.destroy('fatMeasurement');
    const submitResult = async () => {
      const response = await submitTaskByPad({
        instId,
        taskResult: JSON.stringify(resultWithAge),
        taskParam: '',
      });

      if (response.resultCode === '0') {
        message.success('体脂数据保存成功');
      } else {
        console.error('体脂任务提交失败:', response.resultMsg);
        message.error(response.resultMsg || '体脂数据保存失败');
      }
      setStep(1);
    };
    submitResult();
  };

  const handleMeasurementStatus = (status: string) => {
    console.log('测量状态:', status);
  };

  // 监听Android回调
  useEffect(() => {
    // 初始化VConsole
    const vConsoleInstance = vConsoleManager.init();

    const fetchInstanceData = async () => {
      messageApi.destroy('fatMeasurement');
      messageApi.open({
        key: 'fatMeasurement',
        type: 'loading',
        content: '正在获取体脂数据，请稍候...',
        duration: 0,
      });
      const response = await getFollowInstByInstId({ id: instId });
      if (response.resultCode === '0' && response.resultObject) {
        const { taskResult } = response.resultObject;
        const taskResultObj = JSON.parse(taskResult);
        setFatResult(taskResultObj);
        messageApi.destroy('fatMeasurement');
        if (taskResultObj?.age) {
          setAge(taskResultObj?.age);
          sessionStorage.setItem('followup_age', taskResultObj.age.toString());
        }
        if (taskResultObj?.height) {
          setHeight(taskResultObj?.height);
        }
        if (taskResultObj?.weight) {
          setWeight(taskResultObj?.weight);
        }
      }
    };
    fetchInstanceData();

    if (window) {
      window.onHeightFatMeasurementResult = handleMeasurementResult;
      window.onHeightFatMeasurementStatus = handleMeasurementStatus;
    }

    return () => {
      if (window.Android) {
        window.onHeightFatMeasurementResult = undefined;
        window.onHeightFatMeasurementStatus = undefined;
      }
      if (vConsoleInstance) {
        vConsoleManager.destroy();
      }
    };
  }, []);

  const onBack = () => {
    const nextRoute = getNextRouteByTaskType('backward');
    if (nextRoute) history.replace(nextRoute);
  };

  // 处理完成操作
  const onNext = () => {
    if (!fatResult?.bmi) {
      return;
    }
    handleCompleteAction();
  };

  // 根据BMI值获取文案和图片
  const getBmiInfo = (bmi: number) => {
    if (!bmi || bmi <= 0) {
      return {
        text: 'BMI：--',
        image: require('@/assets/image/followup/icon_bmi_data_1.png'),
      };
    }

    if (bmi < 18.5) {
      return {
        text: `BMI：${bmi}  偏瘦`,
        image: require('@/assets/image/followup/icon_bmi_data_1.png'),
      };
    } else if (bmi < 23.9) {
      return {
        text: `BMI：${bmi}  正常`,
        image: require('@/assets/image/followup/icon_bmi_data_2.png'),
      };
    } else if (bmi < 27.9) {
      return {
        text: `BMI：${bmi}  偏胖`,
        image: require('@/assets/image/followup/icon_bmi_data_3.png'),
      };
    } else {
      return {
        text: `BMI：${bmi}  肥胖`,
        image: require('@/assets/image/followup/icon_bmi_data_4.png'),
      };
    }
  };

  // 处理下一步按钮点击
  const handleNextStep = () => {
    setStep(2);
    startFatMeasurement();
  };

  return (
    <>
      {contextHolder}
      <div className="fat-page">
        <CompleteLoadingModal visible={completeLoading} />
        <div className="fat-page-wrap">
          <div className="fat-page-left">
            <div className="fat-page-left-top">
              <div className="left-top-head">
                最近一次测量：
                {fatResult?.measureDatetime
                  ? fatResult?.measureDatetime
                  : '暂无数据'}
              </div>
              <table>
                <tr>
                  <td>
                    <div>
                      <span>身高</span>
                      <span>{fatResult?.height || '--'}cm</span>
                    </div>
                  </td>
                  <td>
                    <div>
                      <span>体重</span>
                      <span>{fatResult?.weight || '--'}Kg</span>
                    </div>
                  </td>
                  <td>
                    <div>
                      <span>脂肪率</span>
                      <span>{fatResult?.fatPercentage || '--'}%</span>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td>
                    <div>
                      <span>人体水分</span>
                      <span>{fatResult?.moisturePercentage || '--'}%</span>
                    </div>
                  </td>
                  <td>
                    <div>
                      <span>人体肌肉</span>
                      <span>{fatResult?.muscleWeight || '--'}%</span>
                    </div>
                  </td>
                  <td rowSpan={2}>
                    <div className="fat-page-bmi">
                      {getBmiInfo(fatResult?.bmi).text}
                    </div>
                    <div className="fat-page-bmi-img">
                      <img src={getBmiInfo(fatResult?.bmi).image} alt="" />
                    </div>
                  </td>
                </tr>
                <tr>
                  <td>
                    <div>
                      <span>基础代谢</span>
                      <span>{fatResult?.basicMetabolism || '--'}kcal</span>
                    </div>
                  </td>
                  <td>
                    <div>
                      <span>人体骨骼</span>
                      <span>{fatResult?.skeletonWeight || '--'}Kg</span>
                    </div>
                  </td>
                </tr>
              </table>
            </div>
            <div className="fat-page-left-bottom">
              {step === 1 ? (
                <div className="left-bottom-content">
                  <div className="fat-page-title">
                    体脂测量步骤一：完善基本信息
                  </div>
                  <div className="fat-page-steps">
                    <div className="fat-page-step">
                      <div className="fat-page-step-title">
                        年龄：<span>{age}岁</span>
                      </div>
                      <div className="fat-page-step-content">
                        <RuleLine
                          min={0}
                          max={120}
                          touchMin={0}
                          touchMax={120}
                          defaultValue={age}
                          back={handleAgeChange}
                          list={[
                            { name: '0', value: 0 },
                            { name: '10', value: 10 },
                            { name: '20', value: 20 },
                            { name: '30', value: 30 },
                            { name: '40', value: 40 },
                            { name: '50', value: 50 },
                            { name: '60', value: 60 },
                            { name: '70', value: 70 },
                            { name: '80', value: 80 },
                            { name: '90', value: 90 },
                            { name: '100', value: 100 },
                            { name: '110', value: 110 },
                            { name: '120', value: 120 },
                          ]}
                        />
                      </div>
                    </div>

                    <div className="fat-page-step">
                      <div className="fat-page-step-title">
                        身高：<span>{height}cm</span>
                      </div>
                      <div className="fat-page-step-content">
                        <RuleLine
                          min={0}
                          max={250}
                          touchMin={0}
                          touchMax={250}
                          defaultValue={height}
                          back={handleHeightChange}
                          list={[
                            { name: '0', value: 0 },
                            { name: '10', value: 10 },
                            { name: '20', value: 20 },
                            { name: '30', value: 30 },
                            { name: '40', value: 40 },
                            { name: '50', value: 50 },
                            { name: '60', value: 60 },
                            { name: '70', value: 70 },
                            { name: '80', value: 80 },
                            { name: '90', value: 90 },
                            { name: '100', value: 100 },
                            { name: '110', value: 110 },
                            { name: '120', value: 120 },
                            { name: '130', value: 130 },
                            { name: '140', value: 140 },
                            { name: '150', value: 150 },
                            { name: '160', value: 160 },
                            { name: '170', value: 170 },
                            { name: '180', value: 180 },
                            { name: '190', value: 190 },
                            { name: '200', value: 200 },
                            { name: '210', value: 210 },
                            { name: '220', value: 220 },
                            { name: '230', value: 230 },
                            { name: '240', value: 240 },
                            { name: '250', value: 250 },
                          ]}
                        />
                      </div>
                    </div>

                    <div className="fat-page-step">
                      <div className="fat-page-step-title">
                        体重：<span>{weight}Kg</span>
                      </div>
                      <div className="fat-page-step-content">
                        <RuleLine
                          min={0}
                          max={150}
                          touchMin={0}
                          touchMax={150}
                          defaultValue={weight}
                          back={handleWeightChange}
                          list={[
                            { name: '0', value: 0 },
                            { name: '10', value: 10 },
                            { name: '20', value: 20 },
                            { name: '30', value: 30 },
                            { name: '40', value: 40 },
                            { name: '50', value: 50 },
                            { name: '60', value: 60 },
                            { name: '70', value: 70 },
                            { name: '80', value: 80 },
                            { name: '90', value: 90 },
                            { name: '100', value: 100 },
                            { name: '110', value: 110 },
                            { name: '120', value: 120 },
                            { name: '130', value: 130 },
                            { name: '140', value: 140 },
                            { name: '150', value: 150 },
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="left-bottom-footer">
                    <div className={`fat-page-btn`} onClick={handleNextStep}>
                      {fatResult?.height ? '重新测量' : '开始测量'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="left-bottom-content">
                  <img
                    src={require('@/assets/image/followup/pic_tip_hbf_5.png')}
                    alt=""
                    style={{ width: '100%' }}
                  />
                </div>
              )}
            </div>
          </div>
          <div className="fat-page-right">
            <div className="fat-page-right-wrap">
              <img
                src={require('@/assets/image/followup/pic_tip_hbf_1.png')}
                alt=""
              />
            </div>
          </div>
        </div>

        <div className="fat-page-footer">
          <div className="fat-page-footer-btn" onClick={onBack}>
            上一步
          </div>
          <Button
            className={`fat-page-footer-btn ${!fatResult?.bmi ? 'disabled' : ''}`}
            onClick={onNext}
            loading={completeLoading}
          >
            {hasNextRoute() ? '下一步' : '完成'}
          </Button>
        </div>
      </div>
    </>
  );
};

export default Fat;
