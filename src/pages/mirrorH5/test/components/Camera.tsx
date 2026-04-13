import React, { useRef, useEffect, useState } from 'react';
import { CameraOutlined, FileImageOutlined } from '@ant-design/icons';
import { message } from 'antd';
import ImageCropper from './ImageCropper';
import { uploadFile, tongueImageCheckAliyun, facialImageCheckAliyun } from '@/services/selfTest';
import './camera.less';

// 微信JS-SDK类型声明
declare global {
  interface Window {
    wx: any;
  }
}

interface CameraProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  personId: string;
  reportId: string;
}

const Camera: React.FC<CameraProps> = ({ currentStep, setCurrentStep, personId, reportId }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cropperRef = useRef<any>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user'); // 前置/后置
  const [imageToCrop, setImageToCrop] = useState<string | null>(null); // 待裁剪的图片
  const [showCropper, setShowCropper] = useState(false); // 是否显示裁剪界面
  const [loading, setLoading] = useState(false); // 上传加载状态

  const tongueImg = 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com/images/hospital-app/minipro/agent/new/tongue2.png';
  const faceImg = 'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com/images/hospital-app/minipro/agent/new/face2.png';

  // 启动摄像头
  useEffect(() => {
    let mediaStream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        console.log('🎥 开始启动摄像头...', { facingMode });

        // 先停止之前的摄像头
        if (stream) {
          console.log('🛑 停止之前的摄像头流');
          stream.getTracks().forEach(track => track.stop());
        }

        console.log('📞 请求摄像头权限...');
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode, // 根据状态切换前置/后置摄像头
            // aspectRatio: { ideal: 390 / 844 }, // 竖屏比例 9:16
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });

        console.log('✅ 摄像头权限已获取', mediaStream);

        if (videoRef.current) {
          const video = videoRef.current;

          // 先设置事件监听器，再设置 srcObject
          video.onloadedmetadata = () => {
            video
              .play()
              .then(() => {
                console.log('▶️ 视频播放成功');
              })
              .catch(err => {
                console.error('❌ 视频播放失败:', err);
              });
          };

          // 添加更多事件监听用于调试
          video.onloadstart = () => console.log('🔄 loadstart 事件触发');
          video.onloadeddata = () => console.log('📥 loadeddata 事件触发');
          video.oncanplay = () => console.log('✅ canplay 事件触发');
          video.oncanplaythrough = () => console.log('✅✅ canplaythrough 事件触发');
          video.onplay = () => console.log('▶️ play 事件触发');
          video.onplaying = () => console.log('▶️▶️ playing 事件触发');
          video.onerror = e => console.error('❌ video error 事件:', e);

          video.srcObject = mediaStream;
          setStream(mediaStream);

          console.log('📹 srcObject 已设置，等待元数据加载...');

          // 如果视频已经加载完成（可能在设置 srcObject 之前就完成了）
          if (video.readyState >= 1) {
            // HAVE_METADATA
            console.log('⚡ 视频元数据已经存在，直接播放');
            video
              .play()
              .then(() => {
                console.log('▶️ 视频播放成功（直接播放）');
              })
              .catch(err => {
                console.error('❌ 视频播放失败（直接播放）:', err);
              });
          } else {
            // 添加超时检查机制：如果 1.5 秒后元数据还没加载，主动尝试播放
            console.log('⏰ 设置 1.5 秒超时检查');
            const timeoutId = setTimeout(() => {
              console.log('⏰ 超时检查触发，当前 readyState:', video.readyState);

              if (video.readyState >= 1) {
                console.log('✅ 元数据已加载（超时检查），尝试播放');
                video
                  .play()
                  .then(() => {
                    console.log('▶️ 视频播放成功（超时检查）');
                  })
                  .catch(err => {
                    console.error('❌ 视频播放失败（超时检查）:', err);
                  });
              } else {
                console.warn('⚠️ 1.5秒后元数据仍未加载，尝试强制播放');
                // 直接尝试播放，即使 readyState 为 0
                video
                  .play()
                  .then(() => {
                    console.log('▶️ 视频强制播放成功');
                  })
                  .catch(err => {
                    // 尝试重新设置 srcObject
                    const currentStream = video.srcObject;
                    video.srcObject = null;
                    setTimeout(() => {
                      video.srcObject = currentStream;
                      setTimeout(() => {
                        console.log('🔄 重新尝试播放');
                        video.play().catch(e => console.error('❌ 重试失败:', e));
                      }, 500);
                    }, 100);
                  });
              }
            }, 800);

            // 清理定时器
            video.addEventListener(
              'loadedmetadata',
              () => {
                console.log('🔔 loadedmetadata 事件触发，清除超时定时器');
                clearTimeout(timeoutId);
              },
              { once: true }
            );
          }
        } else {
          console.warn('⚠️ videoRef.current 为 null');
        }
      } catch (error) {
        console.error('❌ 摄像头启动失败:', error);
        message.error('无法访问摄像头，请检查权限设置');
      }
    };

    startCamera();

    // 清理函数：组件卸载时关闭摄像头
    return () => {
      console.log('🧹 清理摄像头资源');
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
      // 清理所有事件监听
      if (videoRef.current) {
        const video = videoRef.current;
        video.onloadedmetadata = null;
        video.onloadstart = null;
        video.onloadeddata = null;
        video.oncanplay = null;
        video.oncanplaythrough = null;
        video.onplay = null;
        video.onplaying = null;
        video.onerror = null;
      }
    };
  }, [facingMode]); // 依赖 facingMode，切换时重启摄像头

  // 拍照功能
  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      // 设置 canvas 尺寸与视频一致
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      if (context) {
        // 前置摄像头保持与视频一致的镜像效果，后置摄像头不翻转
        const needMirror = facingMode === 'user';
        if (needMirror) {
          context.save();
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        if (needMirror) {
          context.restore();
        }

        // 将 canvas 转换为图片
        const imageData = canvas.toDataURL('image/jpeg', 0.95);

        // 显示裁剪界面
        setImageToCrop(imageData);
        setShowCropper(true);
      }
    }
  };

  // 读取相册 - 使用微信JS-SDK
  const handleSelectFromAlbum = () => {
    if (typeof window.wx !== 'undefined') {
      window.wx.ready(() => {
        window.wx.chooseImage({
          count: 1, // 最多选择1张图片
          sizeType: ['original'], // 可以指定是原图还是压缩图，默认二者都有
          sourceType: ['album'], // 可以指定来源是相册还是相机，默认二者都有
          success: (res: any) => {
            const localId = res.localIds[0]; // 返回选定照片的本地ID列表
            console.log('选择的图片localId:', localId);

            // 获取图片的base64数据
            window.wx.getLocalImgData({
              localId,
              success: (imgRes: any) => {
                let base64Data = imgRes.localData;

                // 处理base64格式（iOS可能不带前缀）
                if (base64Data.indexOf('data:image') !== 0) {
                  base64Data = `data:image/jpeg;base64,${base64Data}`;
                }

                // 显示裁剪界面
                setImageToCrop(base64Data);
                setShowCropper(true);
              },
              fail: (error: any) => {
                console.error('获取图片数据失败:', error);
                message.error('获取图片数据失败');
              },
            });
          },
          fail: (error: any) => {
            console.error('选择图片失败:', error);
            message.error('选择图片失败');
          },
        });
      });
    } else {
      // 非微信环境下的降级处理
      message.warning('请在微信中打开此页面');
    }
  };

  // 翻转摄像头
  const handleFlipCamera = () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    console.log('🔄 翻转摄像头', { from: facingMode, to: newMode });
    setFacingMode(newMode);
    message.info(facingMode === 'user' ? '切换到后置摄像头' : '切换到前置摄像头');
  };

  // base64转File对象
  const base64ToFile = (base64: string, filename: string): File => {
    const arr = base64.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    // eslint-disable-next-line
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  // 裁剪确认
  const handleCropConfirm = async (croppedImage: string) => {
    try {
      setLoading(true);

      // 1. 将base64转换为File对象
      const filename = `${currentStep}${Date.now()}.jpg`;
      const file = base64ToFile(croppedImage, filename);
      // 本地下载这个图片file ，不是croppedImage

      console.log('开始上传图片:', file);
      // 2. 上传文件
      const uploadRes = await uploadFile(file);
      console.log('上传成功:', uploadRes);

      // 判断响应是否为数组，如果是数组则取第一个元素
      const result = Array.isArray(uploadRes) ? uploadRes[0] : uploadRes;

      if (result?.resultCode !== '0' || !result?.resultObject) {
        throw new Error(result?.resultMsg || '上传失败，未返回文件信息');
      }

      const uploadResult = result.resultObject;
      const { fileId, fileName, filePathInServer } = uploadResult;

      if (!fileId || !fileName || !filePathInServer) {
        throw new Error('上传返回的文件信息不完整');
      }

      // message.success('图片上传成功！');
      console.log('上传结果:', { fileId, fileName, filePathInServer });

      // 3. 根据当前步骤调用对应的分析接口
      if (currentStep === 1) {
        // 舌头分析（传递数组格式）
        console.log('开始舌头分析...');
        const tongueParams = [
          {
            personId,
            reportId,
            fileId,
            fileName,
            filePath: filePathInServer,
            tongueImageSide: '1', // 1: 舌面
          },
        ];
        const tongueRes = await tongueImageCheckAliyun(tongueParams);
        console.log('舌头分析结果:', tongueRes);

        if (tongueRes?.resultCode === '0') {
          message.success('图片扫描成功！');
          // 切换到下一步（面诊）
          setCurrentStep(2);
        } else {
          throw new Error(tongueRes?.resultMsg || '舌诊分析失败');
        }
      } else if (currentStep === 2) {
        // 面部分析
        console.log('开始面部分析...');
        const faceParams = {
          personId,
          reportId,
          fileId,
          fileName,
          filePath: filePathInServer,
        };
        const faceRes = await facialImageCheckAliyun(faceParams);
        console.log('面部分析结果:', faceRes);

        if (faceRes?.resultCode === '0') {
          message.success('图片扫描成功！');
          // 切换到下一步（问诊）
          setCurrentStep(3);
        } else {
          throw new Error(faceRes?.resultMsg || '面诊分析失败');
        }
      }

      // 关闭裁剪界面
      setTimeout(() => {
        // 停止扫描动画
        cropperRef.current?.stopScanAnimation();
        // 关闭裁剪界面
        setShowCropper(false);
        setImageToCrop(null);
      }, 1000);
    } catch (error: any) {
      console.error('处理失败:', error);
      setTimeout(() => {
        // // 停止扫描动画
        cropperRef.current?.stopScanAnimation();
        // 关闭裁剪界面
        setShowCropper(false);
        setImageToCrop(null);
      }, 1000);

      // message.error(error?.message || '操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 裁剪取消
  const handleCropCancel = () => {
    setShowCropper(false);
    setImageToCrop(null);
  };

  // 根据当前步骤获取提示文本和遮罩图片
  const getTipAndImage = () => {
    if (currentStep === 1) {
      return {
        tip: '根据下图中示例对准舌正面，舌体放松，舌面平展，舌尖略向下，口张大不要太用力',
        img: tongueImg,
      };
    }
    if (currentStep === 2) {
      return {
        tip: '根据下图中示例对准面部，保持自然表情，光线充足',
        img: faceImg,
      };
    }
    return { tip: '', img: '' };
  };

  const { tip, img } = getTipAndImage();

  return (
    <>
      <div className="camera">
        <div className="camera-content">
          <div className="camera-tip">{tip}</div>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="camera-video"
            style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
          />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          {img && (
            <div className="camera-overlay">
              <img src={img} alt="" style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }} />
            </div>
          )}
        </div>

        <div className="camera-footer">
          <div className="camera-footer-item" onClick={handleSelectFromAlbum}>
            <FileImageOutlined style={{ fontSize: '20px' }} />
            <span>读取相册</span>
          </div>

          <div className="camera-footer-item" onClick={handleCapture}>
            <div className="camera-circle" />
          </div>

          <div className="camera-footer-item" onClick={handleFlipCamera}>
            <CameraOutlined style={{ fontSize: '20px' }} />
            <span>翻转相机</span>
          </div>
        </div>
      </div>

      {/* 图片裁剪组件 */}
      {showCropper && imageToCrop && (
        <ImageCropper
          ref={cropperRef}
          image={imageToCrop}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
          loading={loading}
        />
      )}
    </>
  );
};

export default Camera;
