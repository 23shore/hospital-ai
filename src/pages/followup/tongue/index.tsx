import { message, Image } from 'antd';
import React, { useState, useEffect, useRef } from 'react';
import { UploadOutlined, LoadingOutlined } from '@ant-design/icons';
import {
  uploadFile,
  submitTaskByPad,
  getFollowInstByInstId,
  // complete
} from '@/services/followup';
import { useSearchParams, history } from 'umi';
import { useCompleteHandler, CompleteLoadingModal } from '@/utils/followupUtils';
import './index.less';
import vConsoleManager from '@/utils/vconsole';
import { getNextRouteByTaskType, hasNextRoute } from '@/constants/routes';
import tongue1 from '@/assets/image/followup/tongue1.png';
import tongue2 from '@/assets/image/followup/tongue2.png';

interface UploadResult {
  fileId: string;
  filePathInServer: string;
}

const Tongue = () => {
  const [searchParams] = useSearchParams();
  const personId = searchParams.get('personId') || '';
  const planId = searchParams.get('planId') || '';
  const startDate = searchParams.get('startDate') || '';
  const instId = searchParams.get('instId') || '';
  // 消息API
  const [messageApi, contextHolder] = message.useMessage();
  // 任务列表状态
  // const [taskList, setTaskList] = useState<any[]>([]);

  // 使用公共的完成处理Hook
  const { completeLoading, handleCompleteAction } = useCompleteHandler(planId, personId, startDate);

  // 舌面采集状态
  const [tongueTopUploading, setTongueTopUploading] = useState(false);
  const [tongueTopResult, setTongueTopResult] = useState<UploadResult | null>(null);

  // 舌底采集状态
  const [tongueBottomUploading, setTongueBottomUploading] = useState(false);
  const [tongueBottomResult, setTongueBottomResult] = useState<UploadResult | null>(null);

  // 当前拍照类型状态
  const [currentPhotoType, setCurrentPhotoType] = useState<'top' | 'bottom' | null>(null);
  const [photoResolve, setPhotoResolve] = useState<((value: boolean) => void) | null>(null);

  // 使用useRef来存储当前状态，确保回调函数能访问到最新值
  const currentPhotoTypeRef = useRef<'top' | 'bottom' | null>(null);
  const photoResolveRef = useRef<((value: boolean) => void) | null>(null);

  // 更新ref值
  useEffect(() => {
    currentPhotoTypeRef.current = currentPhotoType;
  }, [currentPhotoType]);

  useEffect(() => {
    photoResolveRef.current = photoResolve;
  }, [photoResolve]);

  useEffect(() => {
    // 初始化VConsole
    const vConsoleInstance = vConsoleManager.init();
    loadTaskList();

    // 查询当前实例是否已有数据
    if (instId) {
      fetchInstanceData();
    }

    // 设置拍照结果回调函数
    (window as any).onTonguePhotoResult = async (result: any) => {
      console.log('✅ 安卓端拍照结果回调被调用:', result);

      try {
        // 解析返回的结果
        const photoData = typeof result === 'string' ? JSON.parse(result) : result;

        if (photoData && photoData.success === true) {
          console.log('✅ 拍照成功，文件路径：', photoData.photoPath);

          // 如果有文件路径，调用安卓端获取Base64数据
          if (photoData.photoPath) {
            const android = (window as any).Android;
            if (android && android.getPhotoBase64) {
              console.log('📱 调用安卓端getPhotoBase64方法获取Base64数据');
              android.getPhotoBase64(photoData.photoPath);
            } else {
              console.error('❌ 安卓端getPhotoBase64方法不存在');
              if (photoResolveRef.current) {
                photoResolveRef.current(false);
              }
            }
          } else {
            console.error('❌ 未获取到文件路径');
            if (photoResolveRef.current) {
              photoResolveRef.current(false);
            }
          }
        } else {
          console.error('❌ 安卓端拍照失败:', photoData.message || '拍照失败');
          message.error(photoData.message || '拍照失败，请重试');
          if (photoResolveRef.current) {
            photoResolveRef.current(false);
          }
        }
      } catch (error) {
        console.error('❌ 处理安卓端拍照结果异常:', error);
        if (photoResolveRef.current) {
          photoResolveRef.current(false);
        }
      }
    };

    // 设置Base64数据回调函数
    (window as any).onPhotoBase64Result = async (base64Data: any) => {
      console.log('✅ 安卓端Base64数据回调被调用:', base64Data.substring(0, 50));

      try {
        if (base64Data.startsWith('data:image')) {
          // 是Base64数据
          console.log('✅ 获取到Base64数据，开始处理...');
          console.log('照片路径:', base64Data.substring(0, 100));

          // 上传拍照结果到服务器
          if (currentPhotoTypeRef.current) {
            const uploadResult = await uploadPhotoToServer(base64Data, currentPhotoTypeRef.current);
            if (photoResolveRef.current) {
              photoResolveRef.current(uploadResult);
            }
          } else {
            console.error('❌ 当前拍照类型未设置');
            if (photoResolveRef.current) {
              photoResolveRef.current(false);
            }
          }
        } else {
          // 是错误信息
          const error = JSON.parse(base64Data);
          console.error('❌ 获取Base64失败：', error.error);
          message.error(`获取图片数据失败：${error.error || '未知错误'}`);
          if (photoResolveRef.current) {
            photoResolveRef.current(false);
          }
        }
      } catch (error) {
        console.error('❌ 处理Base64数据异常:', error);
        if (photoResolveRef.current) {
          photoResolveRef.current(false);
        }
      }
    };

    return () => {
      if (vConsoleInstance) {
        vConsoleManager.destroy();
      }
      // 清理全局回调函数
      if ((window as any).onTonguePhotoResult) {
        delete (window as any).onTonguePhotoResult;
      }
      if ((window as any).onPhotoBase64Result) {
        delete (window as any).onPhotoBase64Result;
      }
    };
  }, []); // 移除依赖项，只在组件挂载时设置一次

  // 查询实例数据
  const fetchInstanceData = async () => {
    const key = 'fetchInstanceData';

    try {
      // messageApi.open({
      //   key,
      //   type: 'loading',
      //   content: '加载舌象数据中...',
      // });

      const response = await getFollowInstByInstId({ id: instId });

      if (response.resultCode === '0' && response.resultObject) {
        const data = response.resultObject;
        console.log('查询到舌象实例数据:', data);

        // 如果已有舌象图片数据，设置为已上传状态
        if (data.tongueImgs && data.tongueImgs.length > 0) {
          // 假设第一张是舌面，第二张是舌底
          if (data.tongueImgs[0]) {
            setTongueTopResult({
              fileId: data.taskParam?.split(',')[0] || '',
              filePathInServer: data.tongueImgs[0],
            });
          }
          if (data.tongueImgs[1]) {
            setTongueBottomResult({
              fileId: data.taskParam?.split(',')[1] || '',
              filePathInServer: data.tongueImgs[1],
            });
          }

          // messageApi.open({
          //   key,
          //   type: 'success',
          //   content: '舌象数据加载成功',
          //   duration: 2,
          // });
        } else {
          messageApi.destroy(key);
        }
      } else {
        // messageApi.open({
        //   key,
        //   type: 'error',
        //   content: '舌象数据加载失败',
        //   duration: 2,
        // });
        console.error('查询实例数据失败:', response.resultMsg);
      }
    } catch (error) {
      console.error('查询实例数据失败:', error);
      // messageApi.open({
      //   key,
      //   type: 'error',
      //   content: '舌象数据加载异常',
      //   duration: 2,
      // });
    }
  };

  // 从sessionStorage加载任务列表
  const loadTaskList = () => {
    try {
      const storedTaskList = sessionStorage.getItem('followup_taskList');
      if (storedTaskList) {
        // const tasks = JSON.parse(storedTaskList);
        // setTaskList(tasks);
      }
    } catch (error) {
      console.error('加载任务列表失败:', error);
    }
  };

  // 安卓端拍照处理
  const handleAndroidPhoto = (type: 'top' | 'bottom'): Promise<boolean> => {
    return new Promise(resolve => {
      console.log('📱 开始调用安卓端拍照, 类型:', type);
      const android = (window as any).Android;
      console.log('📱 安卓对象:', android);

      if (typeof android !== 'undefined' && android.takeTonguePhoto) {
        console.log('✅ 安卓端takeTonguePhoto方法存在');

        // 设置当前拍照类型和resolve函数
        setCurrentPhotoType(type);
        setPhotoResolve(() => resolve);
        console.log('✅ 已设置当前拍照类型:', type);

        // 调用安卓端拍照方法
        try {
          console.log('📱 调用安卓端takeTonguePhoto方法');
          android.takeTonguePhoto(type === 'top' ? 1 : 2);
          console.log('✅ 安卓端takeTonguePhoto方法调用成功');
        } catch (error) {
          console.error('❌ 调用安卓端拍照方法失败:', error);
          resolve(false);
        }
      } else {
        // 不在安卓环境中，提示用户
        console.log('❌ 非安卓环境，无法使用拍照功能');
        console.log('📱 Android对象:', android);
        console.log('📱 takeTonguePhoto方法:', android?.takeTonguePhoto);
        message.warning('请在安卓端使用拍照功能');
        resolve(false);
      }
    });
  };

  // 上传拍照结果到服务器
  const uploadPhotoToServer = async (photoData: any, type: 'top' | 'bottom'): Promise<boolean> => {
    try {
      if (type === 'top') {
        setTongueTopUploading(true);
      } else {
        setTongueBottomUploading(true);
      }

      // 将拍照数据转换为文件对象
      const file = await dataURLToFile(photoData);

      // 确保图片尺寸为 700×700
      const resizedFile = await resizeImageTo700x700(file);

      const response = await uploadFile(resizedFile);

      // 判断响应是否为数组，如果是数组则取第一个元素
      const result = Array.isArray(response) ? response[0] : response;

      if (result.resultCode === '0') {
        if (type === 'top') {
          setTongueTopResult(result.resultObject);
          message.success('舌面图片上传成功');
        } else {
          setTongueBottomResult(result.resultObject);
          message.success('舌底图片上传成功');
        }
        return true;
      }
      message.error(result.resultMsg || `${type === 'top' ? '舌面' : '舌底'}图片上传失败`);
      return false;
    } catch (error) {
      console.error(`${type === 'top' ? '舌面' : '舌底'}图片上传异常:`, error);
      message.error(`${type === 'top' ? '舌面' : '舌底'}图片上传异常，请重试`);
      return false;
    } finally {
      if (type === 'top') {
        setTongueTopUploading(false);
      } else {
        setTongueBottomUploading(false);
      }
    }
  };

  // 将Data URL转换为File对象
  const dataURLToFile = (dataURL: string): Promise<File> => {
    return new Promise((resolve, reject) => {
      try {
        const arr = dataURL.split(',');
        const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        // eslint-disable-next-line
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const file = new File([u8arr], `tongue-${Date.now()}.jpg`, {
          type: mime,
        });
        resolve(file);
      } catch (error) {
        reject(error);
      }
    });
  };

  // 将图片调整为 700×700 像素
  const resizeImageTo700x700 = (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = document.createElement('img') as HTMLImageElement;

      img.onload = () => {
        // 设置画布尺寸为 700×700
        canvas.width = 700;
        canvas.height = 700;

        if (ctx) {
          // 绘制图片到画布，保持比例并居中
          const scale = Math.max(700 / img.width, 700 / img.height);
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;
          const x = (700 - scaledWidth) / 2;
          const y = (700 - scaledHeight) / 2;

          ctx.drawImage(img, x, y, scaledWidth, scaledHeight);

          // 将画布转换为 Blob
          canvas.toBlob(
            blob => {
              if (blob) {
                const resizedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                });
                resolve(resizedFile);
              } else {
                reject(new Error('Failed to resize image'));
              }
            },
            'image/jpeg',
            0.8
          );
        } else {
          reject(new Error('Failed to get canvas context'));
        }
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  };

  // 处理舌面采集
  const handleTongueTopCapture = async () => {
    const success = await handleAndroidPhoto('top');
    if (!success) {
      // message.error('舌面采集失败，请重试');
    }
  };

  // 处理舌底采集
  const handleTongueBottomCapture = async () => {
    const success = await handleAndroidPhoto('bottom');
    if (!success) {
      // message.error('舌底采集失败，请重试');
    }
  };

  // 检查是否都已上传完成
  const allUploaded = tongueTopResult && tongueBottomResult;

  // 处理下一步跳转
  const handleNextStep = async () => {
    if (!allUploaded) return;

    try {
      // 准备舌象文件ID参数，英文逗号拼接
      const fileIds = [tongueTopResult?.fileId, tongueBottomResult?.fileId].filter(Boolean).join(',');

      // 提交舌象任务
      const response = await submitTaskByPad({
        instId,
        taskResult: '',
        taskParam: fileIds,
      });

      if (response.resultCode === '0') {
        console.log('舌象任务提交成功');

        // 查找心电任务的instId (taskType=6)
        // const heartTask = taskList.find(task => task.taskType === "6");
        // const heartInstId = heartTask?.instId || "";

        // 跳转心电页面
        // history.replace(
        //   `/followup/heart?personId=${personId}&planId=${planId}&startDate=${startDate || dayjs().format("YYYY-MM-DD")}&instId=${heartInstId}&tongueInstId=${instId}`
        // );

        // if(hasNextRoute()) {
        //   const nextRoute = getNextRouteByTaskType("forward");
        //   if (nextRoute) history.replace(nextRoute);
        // } else {
        //   handleComplete();
        // }
        handleCompleteAction();
      } else {
        message.error(response.resultMsg || '舌象任务提交失败');
      }
    } catch (error) {
      console.error('舌象任务提交异常:', error);
      message.error('舌象任务提交异常，请重试');
    }
  };

  // // 处理完成操作
  // const handleComplete = async () => {
  //   try {
  //     // 调用完成随访计划接口
  //     const response = await complete({
  //       planId: planId,
  //       personId: personId,
  //     });

  //     if (response.resultCode === "0") {
  //       message.success("随访任务完成");

  //       // 跳转到完成提示页面
  //       history.replace(
  //         `/followup/tip?personId=${personId}&planId=${planId}&startDate=${startDate}`
  //       );
  //     } else {
  //       console.error("随访计划完成失败:", response.resultMsg);
  //       message.error(response.resultMsg || "随访计划完成失败");
  //     }
  //   } catch (error) {
  //     console.error("随访计划完成异常:", error);
  //     message.error("随访计划完成异常，请重试");
  //   } finally {
  //     setCompleteLoading(false);
  //   }
  // };

  // 处理上一步返回
  const handlePrevStep = () => {
    // history.back();

    // history.replace(
    //   `/followup/question/home?personId=${personId}&planId=${planId}&startDate=${startDate || dayjs().format("YYYY-MM-DD")}`
    // );
    const nextRoute = getNextRouteByTaskType('backward');
    if (nextRoute) history.replace(nextRoute);
  };

  return (
    <div className="tongue-page">
      {contextHolder}
      <CompleteLoadingModal visible={completeLoading} />
      <div className="tongue-page-content">
        <div className="tongue-page-wrap">
          <div className="tongue-page-content-left">
            <div className="tongue-page-content-left-title">舌面采集</div>
            <div className="tongue-page-content-left-content">
              {tongueTopResult?.filePathInServer ? (
                <Image
                  src={tongueTopResult.filePathInServer}
                  alt="舌面采集"
                  width={250}
                  height={250}
                  style={{ borderRadius: 4 }}
                />
              ) : (
                <img src={tongue1} alt="" />
              )}
            </div>
            <div className="tongue-page-content-left-btn">
              <div
                className={`tongue-page-content-left-btn-text ${tongueTopUploading ? 'uploading' : ''} ${tongueTopResult ? 'uploaded' : ''}`}
                onClick={handleTongueTopCapture}
              >
                {tongueTopUploading && (
                  <>
                    <LoadingOutlined style={{ marginRight: 8 }} />
                    上传中...
                  </>
                )}
                {tongueTopResult && <>✓ 重新采集</>}
                {!tongueTopUploading && !tongueTopResult && (
                  <>
                    <UploadOutlined style={{ marginRight: 8 }} />
                    开始采集
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="tongue-page-content-right">
            <div className="tongue-page-content-right-title">舌底采集</div>
            <div className="tongue-page-content-right-content">
              {tongueBottomResult?.filePathInServer ? (
                <Image
                  src={tongueBottomResult.filePathInServer}
                  alt="舌底采集"
                  width={250}
                  height={250}
                  style={{ borderRadius: 8 }}
                />
              ) : (
                <img src={tongue2} alt="" />
              )}
            </div>
            <div className="tongue-page-content-right-btn">
              <div
                className={`tongue-page-content-right-btn-text ${tongueBottomUploading ? 'uploading' : ''} ${tongueBottomResult ? 'uploaded' : ''}`}
                onClick={handleTongueBottomCapture}
              >
                {tongueBottomUploading && (
                  <>
                    <LoadingOutlined style={{ marginRight: 8 }} />
                    上传中...
                  </>
                )}
                {tongueBottomResult && <>✓ 重新采集</>}
                {!tongueBottomUploading && !tongueBottomResult && (
                  <>
                    <UploadOutlined style={{ marginRight: 8 }} />
                    开始采集
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="tongue-page-content-tip">
          <span>温馨提示</span>
          请您尽量在自然光线、避免脸部背光或被阳光直射的环境下拍照。
        </div>
      </div>
      <div className="tongue-page-footer">
        <div className="tongue-page-footer-btn" onClick={handlePrevStep}>
          上一步
        </div>
        <div className={`tongue-page-footer-btn ${allUploaded ? 'active' : 'disabled'}`} onClick={handleNextStep}>
          {hasNextRoute() ? '下一步' : '完成'}
        </div>
      </div>
    </div>
  );
};

export default Tongue;
