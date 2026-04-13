import './index.less';
import { Avatar, DatePicker, message, Skeleton } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useSearchParams, history } from 'umi';
import { queryPadPersonDetail } from '@/services/followup';
import dayjs from 'dayjs';
import AddPatientModal from '../components/AddPatientModal';
import NoData from '@/components/NoData';
import vConsoleManager from '@/utils/vconsole';

const FollowUpDetail = () => {
  const [searchParams] = useSearchParams();
  const personId = searchParams.get('personId') || '';
  const urlStartDate = searchParams.get('startDate') || '';

  // 消息API
  const [messageApi, contextHolder] = message.useMessage();

  // 患者详情数据
  const [patientDetail, setPatientDetail] = useState<any>(null);
  // 加载状态
  const [loading, setLoading] = useState(false);

  // 当前选择的日期
  const [currentStartDate, setCurrentStartDate] = useState(
    urlStartDate || dayjs().format('YYYY-MM-DD')
  );

  // 编辑弹框状态
  const [showEditModal, setShowEditModal] = useState(false);

  // 解析后的舌诊数据
  const [tongueData, setTongueData] = useState<{
    tongueInfo: string[];
    constitution: string;
    tongueImgs: string[];
  } | null>(null);

  // 解析后的心电图数据
  const [ecgData, setEcgData] = useState<{
    heartRate: string;
    qrsWidth: string;
    qtInterval: string;
    stHeight: string;
    prInterval: string;
    resultDescription: string;
  } | null>(null);

  const [bloodData, setBloodData] = useState<{
    sbp: string;
    dbp: string;
    heartRate: string;
    result: string;
  } | null>(null);

  const [fatData, setFatData] = useState<{
    height: string;
    weight: string;
    bmi: string;
    fatPercentage: string;
    moisturePercentage: string;
  } | null>(null);

  // 根据BMI值获取文案和图片
  const getBmiInfo = (bmi: number) => {
    if (!bmi || bmi <= 0) {
      return {
        text: '--',
        image: require('@/assets/image/followup/icon_bmi_data_1.png'),
      };
    }

    if (bmi < 18.5) {
      return {
        text: `偏瘦`,
        image: require('@/assets/image/followup/icon_bmi_data_1.png'),
      };
    } else if (bmi < 23.9) {
      return {
        text: `正常`,
        image: require('@/assets/image/followup/icon_bmi_data_2.png'),
      };
    } else if (bmi < 27.9) {
      return {
        text: `偏胖`,
        image: require('@/assets/image/followup/icon_bmi_data_3.png'),
      };
    } else {
      return {
        text: `肥胖`,
        image: require('@/assets/image/followup/icon_bmi_data_4.png'),
      };
    }
  };

  // 查询患者详情
  const fetchPatientDetail = async (startDate?: string, isEdit?: boolean) => {
    const key = 'fetchPatientDetail';
    const queryDate = startDate || currentStartDate;

    try {
      setLoading(true);
      messageApi.open({
        key,
        type: 'loading',
        content: '加载患者详情中...',
      });

      const response = await queryPadPersonDetail({
        personId: personId,
        startDate: queryDate,
      });

      if (response.resultCode === '0' && response.resultObject) {
        const data = response.resultObject;
        setPatientDetail(data);

        // 解析舌诊数据
        const tongueTask = data.taskList?.find(
          (task: any) => task.taskType === '5'
        );
        if (tongueTask?.taskResult) {
          try {
            const parsedTongueData = JSON.parse(tongueTask.taskResult);
            const tongueInfo = parsedTongueData.tongue || '';
            const tongueLines = tongueInfo
              .split('\n')
              .filter((line: string) => line.trim());
            setTongueData({
              tongueInfo: tongueLines,
              constitution: parsedTongueData.constitution || '暂无体质分析',
              tongueImgs: tongueTask.tongueImgs || [],
            });
          } catch (error) {
            console.error('解析舌诊数据失败:', error);
            setTongueData({
              tongueInfo: [],
              constitution: '暂无体质分析',
              tongueImgs: [],
            });
          }
        } else {
          setTongueData({
            tongueInfo: [],
            constitution: '暂无体质分析',
            tongueImgs: [],
          });
        }

        // 解析心电图数据
        const heartTask = data.taskList?.find(
          (task: any) => task.taskType === '6'
        );
        if (heartTask?.taskResult) {
          try {
            const parsedEcgData = JSON.parse(heartTask.taskResult);
            setEcgData({
              heartRate: parsedEcgData.heartRate || '',
              qrsWidth: parsedEcgData.qrsWidth || '',
              qtInterval: parsedEcgData.qtInterval || '',
              stHeight: parsedEcgData.stHeight || '',
              prInterval: parsedEcgData.prInterval || '',
              resultDescription: parsedEcgData.resultDescription || '',
            });
          } catch (error) {
            console.error('解析心电图数据失败:', error);
            setEcgData({
              heartRate: '',
              qrsWidth: '',
              qtInterval: '',
              stHeight: '',
              prInterval: '',
              resultDescription: '',
            });
          }
        } else {
          setEcgData({
            heartRate: '',
            qrsWidth: '',
            qtInterval: '',
            stHeight: '',
            prInterval: '',
            resultDescription: '',
          });
        }

        // 解析血压数据
        const bloodTask = data.taskList?.find(
          (task: any) => task.taskType === '7'
        );
        if (bloodTask?.taskResult) {
          try {
            const parsedBloodData = JSON.parse(bloodTask.taskResult);
            setBloodData({
              sbp: parsedBloodData.sbp || '',
              dbp: parsedBloodData.dbp || '',
              heartRate: parsedBloodData.heartRate || '',
              result: parsedBloodData.result || '',
            });
          } catch (error) {
            console.error('解析血压数据失败:', error);
            setBloodData({
              sbp: '',
              dbp: '',
              heartRate: '',
              result: '',
            });
          }
        } else {
          setBloodData({
            sbp: '',
            dbp: '',
            heartRate: '',
            result: '',
          });
        }

        // 解析体脂数据
        const fatTask = data.taskList?.find(
          (task: any) => task.taskType === '8'
        );
        if (fatTask?.taskResult) {
          try {
            const parsedFatData = JSON.parse(fatTask.taskResult);
            setFatData({
              height: parsedFatData.height || '',
              weight: parsedFatData.weight || '',
              bmi: parsedFatData.bmi || '',
              fatPercentage: parsedFatData.fatPercentage || '',
              moisturePercentage: parsedFatData.moisturePercentage || '',
            });
          } catch (error) {
            console.error('解析体脂数据失败:', error);
            setFatData({
              height: '',
              weight: '',
              bmi: '',
              fatPercentage: '',
              moisturePercentage: '',
            });
          }
        } else {
          setFatData({
            height: '',
            weight: '',
            bmi: '',
            fatPercentage: '',
            moisturePercentage: '',
          });
        }

        // 解析中医证型数据

        if (isEdit) {
          setShowEditModal(false);
        }

        messageApi.open({
          key,
          type: 'success',
          content: '患者详情加载成功',
          duration: 2,
        });
      } else {
        messageApi.open({
          key,
          type: 'error',
          content: '患者详情加载失败',
          duration: 2,
        });
      }
    } catch (error) {
      console.error('查询患者详情失败:', error);
      messageApi.open({
        key,
        type: 'error',
        content: '患者详情加载异常',
        duration: 2,
      });
    } finally {
      setLoading(false);
    }
  };

  // 处理日期切换
  const handleDateChange = (date: any, dateString: string | string[]) => {
    const dateStr = Array.isArray(dateString) ? dateString[0] : dateString;
    setCurrentStartDate(dateStr);
    if (dateStr) {
      fetchPatientDetail(dateStr);
    }
  };

  // 处理编辑按钮点击
  const handleEdit = () => {
    setShowEditModal(true);
  };

  // 处理编辑成功
  const handleEditSuccess = () => {
    setShowEditModal(false);
    // 重新获取患者详情
    fetchPatientDetail(currentStartDate, true);
  };

  useEffect(() => {
    if (personId) {
      fetchPatientDetail();
    }
  }, []);

  return (
    <div className="follow-up-detail">
      {contextHolder}
      <div className="follow-up-detail-left">
        <Skeleton loading={loading} active>
          <div className="follow-up-detail-head">
            <span>患者信息</span>
            <span onClick={handleEdit}>
              <EditOutlined />
            </span>
          </div>
          <div className="detail-avatar">
            <Avatar
              size={74}
              src={
                patientDetail?.headImg ||
                require('@/assets/image/followup/head.png')
              }
            />
          </div>
          <div className="detail-user-name">
            {patientDetail?.personName || ''}
          </div>
          <div className="detail-user-info">
            <div className="detail-user-info-item">
              {patientDetail?.sex === '1' ? '男' : '女'}
            </div>
            <div className="detail-user-info-item">
              {patientDetail?.age
                ? `${patientDetail.age}岁`
                : patientDetail?.age === 0
                  ? '0岁'
                  : ''}
            </div>
            <div className="detail-user-info-item">
              {patientDetail?.mobile || ''}
            </div>
          </div>
          <div className="detail-user-tags">
            {patientDetail?.tags && patientDetail.tags.length > 0 ? (
              patientDetail.tags.map((tag: any, index: number) => (
                <div key={index} className="detail-user-tag">
                  {tag.tagName || tag}
                </div>
              ))
            ) : (
              <></>
            )}
          </div>
          <div className="detail-user-qrcode">
            <img src={sessionStorage.getItem('qrcodeUrl') || ''} alt="二维码" />
          </div>
        </Skeleton>
      </div>
      <div className="follow-up-detail-right">
        <Skeleton loading={loading} active>
          <div className="follow-up-detail-head">随访记录</div>
          <div className="detail-right-top">
            <div className="detail-right-top-left">
              {patientDetail?.deptName || ''}
            </div>
            <div className="detail-right-top-right">
              <DatePicker
                value={currentStartDate ? dayjs(currentStartDate) : undefined}
                onChange={handleDateChange}
                format="YYYY-MM-DD"
                disabledDate={current => {
                  if (
                    patientDetail?.completedDates &&
                    patientDetail?.completedDates.includes(
                      current.format('YYYY-MM-DD')
                    )
                  ) {
                    return false;
                  }
                  // 禁用今天以后的日期
                  if (current && current > dayjs().endOf('day')) {
                    return true;
                  }

                  return true;
                }}
                onFocus={e => {
                  // 阻止输入框获得焦点
                  e.target.blur();
                  console.log('DatePicker input focus 事件被阻止');
                }}
                onOpenChange={open => {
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
                  document.getElementsByClassName(
                    'follow-up-detail-right'
                  )[0] as HTMLElement
                }
              />
            </div>
          </div>
          <div className="follow-up-detail-content">
            {patientDetail?.status === '1' ? (
              <>
                {patientDetail?.taskList
                  ?.filter((task: any) => task.taskType === '1')
                  .map((task: any, index: number) => (
                    <div
                      key={task.taskId || index}
                      className="follow-up-detail-item"
                    >
                      <div className="follow-up-detail-item-name">
                        <span>【{task.taskName}】</span>
                        <span
                          onClick={() => {
                            const instId = task.instId || '';
                            const title = task.taskName || '';
                            if (instId) {
                              history.push(
                                `/followup/question/detail?instId=${instId}&title=${title}`
                              );
                            }
                          }}
                        >
                          查看问诊
                        </span>
                      </div>
                      <div className="follow-up-detail-item-content">
                        建议：
                        {(() => {
                          try {
                            const taskResult = JSON.parse(
                              task.taskResult || '{}'
                            );
                            return taskResult.device || '';
                          } catch (error) {
                            console.error('解析结果失败:', error);
                            return '';
                          }
                        })()}
                      </div>
                    </div>
                  ))}

                {tongueData && tongueData.tongueInfo.length > 0 && (
                  <div className="follow-up-detail-item">
                    <div className="follow-up-detail-item-name">
                      <span>【舌诊数据】</span>
                    </div>
                    <div
                      className="follow-up-detail-item-content"
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                      }}
                    >
                      {tongueData?.tongueImgs.map(
                        (img: string, index: number) => (
                          <div key={index} className="follow-up-detail-col">
                            <img
                              style={{
                                width: '250px',
                                height: '250px',
                                marginRight: '32px',
                                borderRadius: '4px',
                              }}
                              src={img}
                              alt="舌诊图片"
                            />
                          </div>
                        )
                      )}
                    </div>
                    <div className="follow-up-detail-row">
                      {tongueData?.tongueInfo.map(
                        (line: string, index: number) => (
                          <div key={index} className="follow-up-detail-col">
                            {line}
                          </div>
                        )
                      )}
                    </div>
                    <div className="follow-up-detail-item-content">
                      {tongueData?.constitution}
                    </div>
                  </div>
                )}

                {ecgData &&
                  (ecgData.heartRate || ecgData.resultDescription) && (
                    <div className="follow-up-detail-item">
                      <div className="follow-up-detail-item-name">
                        <span>【心电图数据】</span>
                      </div>

                      <div className="follow-up-detail-row">
                        <div className="follow-up-detail-col3">
                          心率：{ecgData?.heartRate}
                        </div>
                        <div className="follow-up-detail-col3">
                          QRS宽度：
                          {ecgData?.qrsWidth ? `${ecgData.qrsWidth}ms` : 'ms'}
                        </div>
                        <div className="follow-up-detail-col3">
                          QT间期：
                          {ecgData?.qtInterval
                            ? `${ecgData.qtInterval}ms`
                            : 'ms'}
                        </div>
                        <div className="follow-up-detail-col3">
                          ST高度：
                          {ecgData?.stHeight ? `${ecgData.stHeight}mV` : 'mV'}
                        </div>
                        <div className="follow-up-detail-col3">
                          PR间期：
                          {ecgData?.prInterval
                            ? `${ecgData.prInterval}ms`
                            : 'ms'}
                        </div>
                      </div>

                      <div className="follow-up-detail-item-content">
                        结论：{ecgData?.resultDescription}
                      </div>
                    </div>
                  )}

                {bloodData &&
                  (bloodData.sbp || bloodData.dbp || bloodData.result) && (
                    <div className="follow-up-detail-item">
                      <div className="follow-up-detail-item-name">
                        <span>【血压数据】</span>
                      </div>

                      <div className="follow-up-detail-row">
                        <div className="follow-up-detail-col3">
                          收缩压：
                          {bloodData?.sbp ? `${bloodData.sbp}mmHg` : 'mmHg'}
                        </div>
                        <div className="follow-up-detail-col3">
                          舒张压：
                          {bloodData?.dbp ? `${bloodData.dbp}mmHg` : 'mmHg'}
                        </div>
                        <div className="follow-up-detail-col3">
                          心率：{bloodData?.heartRate}
                        </div>
                      </div>

                      <div className="follow-up-detail-item-content">
                        结论：{bloodData?.result}
                      </div>
                    </div>
                  )}

                {fatData &&
                  (fatData.height || fatData.weight || fatData.bmi) && (
                    <div className="follow-up-detail-item">
                      <div className="follow-up-detail-item-name">
                        <span>【体脂数据】</span>
                      </div>

                      <div className="follow-up-detail-row">
                        <div className="follow-up-detail-col3">
                          体脂率：{fatData?.fatPercentage}
                        </div>
                        <div className="follow-up-detail-col3">
                          身高：
                          {fatData?.height ? `${fatData.height}cm` : 'cm'}
                        </div>
                        <div className="follow-up-detail-col3">
                          体重：
                          {fatData?.weight ? `${fatData.weight}Kg` : 'Kg'}
                        </div>
                      </div>

                      <div className="follow-up-detail-item-content">
                        结论：{getBmiInfo(Number(fatData?.bmi) || 0).text}
                      </div>
                    </div>
                  )}
                {patientDetail?.report && (
                  <div className="follow-up-detail-item">
                    <div className="follow-up-detail-item-name">
                      <span>【中医证型】</span>
                    </div>

                    <div className="follow-up-detail-item-content">
                      结论：{patientDetail?.report}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <NoData text="暂无随访记录" />
            )}
          </div>
        </Skeleton>
      </div>

      {/* 编辑弹框 */}
      {showEditModal && (
        <AddPatientModal
          isEdit={true}
          open={showEditModal}
          patientDetail={patientDetail}
          onCancel={() => setShowEditModal(false)}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  );
};

export default FollowUpDetail;
