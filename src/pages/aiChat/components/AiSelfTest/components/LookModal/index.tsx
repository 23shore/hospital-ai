import React, { useEffect, useRef, useState } from 'react';
import PureModal from '@/components/PureModal';
import iconLoading from '@/assets/image/common/iconLoading.png';
import iconTip from '@/assets/image/common/iconTip.png';
import iconError from '@/assets/image/common/iconError.png';
import defaultImage from '@/assets/image/AIChat/defaultImage.png';
import { useModel } from '@/hooks';
import { getThemeImg } from '@/pages/aiChat/theme';
import { faceImageCheck, tongueImageCheck } from '@/services/selfTest';
import { base64ToFile, debounce } from '@/utils/common';
import { message, Modal, Spin, Upload } from 'antd';
import { clearAuthority, getAuthority } from '@/utils/authority';
import dayjs from 'dayjs';
import './index.less';

const LookModal = (props: {
  visible: boolean;
  personId: string;
  reportId: string;
  lookImages: any[];
  setVisible: (visible: boolean) => void;
  onSuccess: (images: any[]) => void;
}) => {
  const { visible, personId, reportId, lookImages, setVisible, onSuccess } = props;
  const [model] = useModel();
  const themeImg = getThemeImg();
  const { cookie } = getAuthority();

  const [step, setStep] = useState<number>(1);
  const [imageTongueTop, setImageTongueTop] = useState<any>({});
  const [imageTongueTopError, setImageTongueTopError] = useState<boolean>(false);
  const [imageTongueBottom, setImageTongueBottom] = useState<any>({});
  const [imageTongueBottomError, setImageTongueBottomError] = useState<boolean>(false);
  const [imageFace, setImageFace] = useState<any>({});
  const [imageFaceError, setImageFaceError] = useState<boolean>(false);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // 上传图片
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const targetText = () => {
    switch (step) {
      case 2:
        return '舌下脉络';
      case 3:
        return '面部图像';
      case 1:
      default:
        return '舌面图像';
    }
  };

  // 初始化摄像头
  const initCamera = async () => {
    try {
      setCameraError('');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 680 },
          height: { ideal: 272 },
        },
        audio: false,
      });
      if (videoRef.current) {
        streamRef.current = stream;
        videoRef.current.srcObject = stream;

        // 等待视频元数据加载完成
        await new Promise((resolve, reject) => {
          if (!videoRef.current) {
            reject(new Error('视频元素不存在'));
            return; // 明确返回
          }

          videoRef.current.onloadedmetadata = () => {
            resolve(true);
          };

          videoRef.current.onerror = () => {
            reject(new Error('视频加载失败'));
          };

          // 设置超时，防止视频一直无法加载
          setTimeout(() => {
            reject(new Error('视频加载超时'));
          }, 5000);
        });

        videoRef.current.play();
        setIsCapturing(true);
      }
    } catch (err) {
      console.error('摄像头访问失败:', err);
      setCameraError('无法访问摄像头，请确保您已授予摄像头权限');
      setIsCapturing(false);
    }
  };

  // 关闭摄像头
  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  };

  // 调用摄像头拍照
  const shoot = async () => {
    if (!isCapturing) {
      await initCamera();
      return;
    }

    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) {
        return;
      }

      // 设置canvas尺寸与视频相同
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // 绘制当前视频帧到canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // 创建照片数据URL
      const photoData = canvas.toDataURL('image/png');

      const file: File = base64ToFile(photoData, `${Date.now()}.png`);
      const formData = new FormData();
      formData.append('file', file);
      setLoading(true);
      const res = await fetch('/app/file/uploadForPcZip', {
        method: 'POST',
        body: formData,
        headers: {
          Cookie: cookie,
        },
      });
      setLoading(false);
      if (!res.ok) {
        if ([401, 403, 504].includes(res.status)) {
          clearAuthority();
          location.href = `/aiChat?showLogin=${dayjs().valueOf()}`;
          message.error('请登录');
          return;
        }
        message.error('服务器繁忙');
        return;
      }
      const data = await res.json();

      const result = data?.[0]?.resultObject || null;
      if (!result) {
        return;
      }
      // 更新对应步骤的图片
      if (step === 1) {
        setImageTongueTop(result || {});
        setImageTongueTopError(false);
      } else if (step === 2) {
        setImageTongueBottom(result || {});
        setImageTongueBottomError(false);
      } else if (step === 3) {
        setImageFace(result || {});
        setImageFaceError(false);
      }

      // 关闭摄像头
      closeCamera();

      // 自动进入下一步（如果是最后一步则不自动跳转）
      if (step < 3) {
        setTimeout(() => setStep(step + 1), 500);
      }
    }
  };

  // 是否正在上传图片
  const isUploadingMessage = useRef<() => void>();
  // 记录正在上传的文件
  const uploadingFiles = useRef(new Set());
  const handleUploadChange = (info: any) => {
    const file = info?.file || {};
    // 使用文件唯一标识
    const fileId = file.uid || file.name;
    if (file.status === 'error') {
      if ([401, 403, 504].includes(file.error?.status)) {
        clearAuthority();
        location.href = `/aiChat?showLogin=${dayjs().valueOf()}`;
        message.error('请登录');
        return;
      }
      message.error('服务器繁忙');
      isUploadingMessage.current?.(); // 关闭 loading
      isUploadingMessage.current = undefined; // 清除引用
      uploadingFiles.current.delete(fileId);
      setIsUploading(false);
      return;
    }
    if (file.status === 'uploading') {
      if (!uploadingFiles.current.has(fileId)) {
        uploadingFiles.current.add(fileId);
        isUploadingMessage.current = message.loading('上传中', 0);
        setIsUploading(true);
      }
      return;
    }
    if (file.status === 'done') {
      const imageFile = file.response?.[0]?.resultObject || {};
      console.log('上传图片成功，file', imageFile);

      isUploadingMessage.current?.(); // 关闭 loading
      isUploadingMessage.current = undefined; // 清除引用
      uploadingFiles.current.delete(fileId);
      setIsUploading(false);

      if (step === 1) {
        setImageTongueTop(imageFile);
        setImageTongueTopError(false);
      } else if (step === 2) {
        setImageTongueBottom(imageFile);
        setImageTongueBottomError(false);
      } else if (step === 3) {
        setImageFace(imageFile);
        setImageFaceError(false);
      }
      // 自动进入下一步（如果是最后一步则不自动跳转）
      if (step < 3) {
        setTimeout(() => setStep(step + 1), 200);
      }
    }
  };

  const onCancel = () => {
    Modal.confirm({
      title: '是否退出采集？',
      content: '退出采集后，本次改动将不会保存',
      className: `custom-modal ${model}`,
      okText: '确定',
      okType: 'primary',
      onOk: () => {
        closeCamera();
        setVisible(false);
        setImageTongueTopError(false);
        setImageTongueBottomError(false);
        setImageFaceError(false);
      },
    });
  };

  const isNextDisabled = () => {
    if (step === 1 && !imageTongueTop?.filePathInServer) {
      return true;
    }
    if (step === 2 && !imageTongueBottom?.filePathInServer) {
      return true;
    }
    if (step === 3 && !imageFace?.filePathInServer) {
      return true;
    }
    return false;
  };

  const onOk = debounce(async () => {
    if (isNextDisabled()) {
      return;
    }
    if (isUploading) {
      message.warning('图片正在上传，请稍后');
      return;
    }
    if (imageTongueTopError || imageTongueBottomError || imageFaceError) {
      return;
    }
    if (!imageTongueTop?.filePathInServer) {
      message.error('请上传舌面图像');
      return;
    }
    if (!imageTongueBottom?.filePathInServer) {
      message.error('请上传舌下脉络');
      return;
    }
    if (!imageFace?.filePathInServer) {
      message.error('请上传面部图像');
      return;
    }
    closeCamera();
    setLoading(true);
    const tongueParams: any = [
      {
        personId,
        reportId,
        fileId: imageTongueTop.fileId,
        fileName: imageTongueTop.fileName,
        filePath: imageTongueTop.filePath,
        tongueImageSide: '1',
      },
      {
        personId,
        reportId,
        fileId: imageTongueBottom.fileId,
        fileName: imageTongueBottom.fileName,
        filePath: imageTongueBottom.filePath,
        tongueImageSide: '2',
      },
    ];
    const faceParams: any = {
      personId,
      reportId,
      fileId: imageFace.fileId,
      fileName: imageFace.fileName,
      filePath: imageFace.filePath,
    };
    const [tongueCheckRes, faceCheckRes] = await Promise.all([tongueImageCheck(tongueParams), faceImageCheck(faceParams)]);
    setLoading(false);
    let step = 3;
    if (tongueCheckRes?.resultCode !== '0') {
      if (tongueCheckRes?.resultObject?.includes('1')) {
        setImageTongueTopError(true);
        step = 1;
      }
      if (tongueCheckRes?.resultObject?.includes('2')) {
        setImageTongueBottomError(true);
        if (step > 2) {
          step = 2;
        }
      }
    }
    if (faceCheckRes?.resultCode !== '0') {
      setImageFaceError(true);
    }
    if (tongueCheckRes?.resultCode !== '0' || faceCheckRes?.resultCode !== '0') {
      setStep(step);
      return;
    }
    message.success('望诊分析成功');
    onSuccess([imageTongueTop, imageTongueBottom, imageFace]);
    setVisible(false);
  });

  useEffect(() => {
    if (visible) {
      setStep(1);
      setImageTongueTop(lookImages?.[0] || {});
      setImageTongueBottom(lookImages?.[1] || {});
      setImageFace(lookImages?.[2] || {});
      setCameraError('');
    } else {
      closeCamera();
    }

    return () => {
      closeCamera();
    };
  }, [visible]);

  return (
    visible && (
      <PureModal width={1200} title="望诊分析" onCancel={onCancel} onOk={onOk} footer={null} maskClosable={false}>
        <Spin spinning={loading}>
          <div className="lookModal">
            <div className="steps">
              <div className={`step${step === 1 ? ' active' : ''}${step > 1 ? ' pass' : ''} ${model}`}>舌面图像</div>
              <img src={iconLoading} alt="" />
              <div className={`step${step === 2 ? ' active' : ''}${step > 2 ? ' pass' : ''} ${model}`}>舌下脉络</div>
              <img src={iconLoading} alt="" />
              <div className={`step${step === 3 ? ' active' : ''}${step > 3 ? ' pass' : ''} ${model}`}>面部图像</div>
            </div>

            <div className="content">
              <div className="content-left">
                <div className="content-title">拍摄{targetText()}</div>
                <div className="content-sub-title">请按照以下指引拍摄您的{targetText()}，确保光线充足、图像清晰</div>

                {step === 3 ? (
                  <>
                    <div className="content-item">
                      <img src={themeImg.iconRight} alt="" />
                      <span>放松面部肌肉，闭合双唇，自然平视摄像头</span>
                    </div>
                    <div className="content-item">
                      <img src={themeImg.iconRight} alt="" />
                      <span>确保您的脸部完整地展示在画面中，不要佩戴帽子、墨镜、口罩等遮挡物</span>
                    </div>
                    <div className="content-item">
                      <img src={themeImg.iconRight} alt="" />
                      <span>确保您的身后没有复杂的图案、其他人像或强光源</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="content-item">
                      <img src={themeImg.iconRight} alt="" />
                      <span>
                        {step === 1 ? '伸出舌头，自然舒展，不要过分用力或卷曲' : '舌尖抵住上颚或门牙后方，使舌下区域充分暴露'}
                      </span>
                    </div>
                    <div className="content-item">
                      <img src={themeImg.iconRight} alt="" />
                      <span>选择光线明亮处，避免阴影遮挡舌头</span>
                    </div>
                    <div className="content-item">
                      <img src={themeImg.iconRight} alt="" />
                      <span>摄像头距离舌头约20-30厘米，保持镜头垂直向下</span>
                    </div>
                  </>
                )}

                {/* 视频预览区域 */}
                <div className={`content-image ${model}`}>
                  <div className="camera-preview" style={{ display: isCapturing ? 'block' : 'none' }}>
                    <video ref={videoRef} className="camera-video" autoPlay playsInline muted />
                    <div className="camera-overlay">
                      <div className="camera-frame" />
                    </div>
                    {cameraError && <div className="camera-error">{cameraError}</div>}
                  </div>
                  <canvas ref={canvasRef} style={{ display: 'none' }} />
                  <img style={{ display: !isCapturing && step === 1 ? 'unset' : 'none' }} src={themeImg.imageTongue} alt="" />
                  <img
                    style={{ display: !isCapturing && step === 2 ? 'unset' : 'none' }}
                    src={themeImg.imageTongueUnder}
                    alt=""
                  />
                  <img style={{ display: !isCapturing && step === 3 ? 'unset' : 'none' }} src={themeImg.imageComplexion} alt="" />
                </div>
                <div className="content-actions">
                  {!isCapturing && (
                    <Upload
                      action="/app/file/uploadForPcZip"
                      onChange={handleUploadChange}
                      accept=".png,.jpg,.jpeg"
                      multiple={false}
                      showUploadList={false}
                      disabled={isUploading}
                    >
                      <div className="action-default-wrap">
                        <div className="action-default">
                          <img src={themeImg.iconImage} alt="" />
                        </div>
                        <span>从本地上传</span>
                      </div>
                    </Upload>
                  )}

                  {isCapturing && (
                    <div className={`action-shoot-wrap ${model}`} onClick={shoot}>
                      <div className={`action-shoot active ${model}`} />
                    </div>
                  )}

                  {!isCapturing && (
                    <div className="action-default-wrap" onClick={shoot}>
                      <div className="action-default">
                        <img src={themeImg.iconPhoto} alt="" />
                      </div>
                      <span>打开摄像头</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="content-right">
                <div className="content-right-top">
                  <div className="content-title">当前采集进度</div>
                  <div className="content-progress">
                    <div className="progress-item">
                      <img src={imageTongueTop?.filePathInServer || defaultImage} alt="舌面图像" />
                      <div
                        className={`progress-item-text ${model} ${imageTongueTop?.filePathInServer ? 'active' : ''} ${imageTongueTopError ? 'error' : ''}`}
                      >
                        {imageTongueTop?.filePathInServer &&
                          (imageTongueTopError ? <img src={iconError} alt="" /> : <img src={themeImg.iconRight} alt="" />)}
                        舌面图像采集
                      </div>
                    </div>
                    <div className="progress-item">
                      <img src={imageTongueBottom?.filePathInServer || defaultImage} alt="舌下脉络" />
                      <div
                        className={`progress-item-text ${model} ${imageTongueBottom?.filePathInServer ? 'active' : ''} ${imageTongueBottomError ? 'error' : ''}`}
                      >
                        {imageTongueBottom?.filePathInServer &&
                          (imageTongueBottomError ? <img src={iconError} alt="" /> : <img src={themeImg.iconRight} alt="" />)}
                        舌下脉络采集
                      </div>
                    </div>
                    <div className="progress-item">
                      <img src={imageFace?.filePathInServer || defaultImage} alt="面部图像" />
                      <div
                        className={`progress-item-text ${model} ${imageFace?.filePathInServer ? 'active' : ''} ${imageFaceError ? 'error' : ''}`}
                      >
                        {imageFace?.filePathInServer &&
                          (imageFaceError ? <img src={iconError} alt="" /> : <img src={themeImg.iconRight} alt="" />)}
                        面部图像采集
                      </div>
                    </div>
                  </div>
                </div>

                <div className="content-right-bottom">
                  <div className="content-title">注意事项</div>
                  <div className="content-item">
                    <img src={iconTip} alt="" />
                    <span>拍摄前30分钟内请勿进食、饮水或吸烟</span>
                  </div>
                  <div className="content-item">
                    <img src={iconTip} alt="" />
                    <span>请在自然光线下拍摄，避免使用滤镜或美颜功能。</span>
                  </div>
                  <div className="content-item">
                    <img src={iconTip} alt="" />
                    <span>舌头伸出时间不宜过长，以免影响舌像真实性</span>
                  </div>
                  <div className="content-item">
                    <img src={iconTip} alt="" />
                    <span>如佩戴假牙，请在拍摄前取出</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="footer">
              {step === 1 && (
                <div className={`footer-button plain ${model}`} onClick={onCancel}>
                  取消
                </div>
              )}
              {step > 1 && (
                <div className={`footer-button plain ${model}`} onClick={() => setStep(step - 1)}>
                  上一步
                </div>
              )}
              {step < 3 && (
                <div
                  className={`footer-button ${!isNextDisabled() ? 'primary' : 'disabled'} ${model}`}
                  onClick={() => {
                    if (!isNextDisabled()) {
                      setStep(step + 1);
                    }
                  }}
                >
                  下一步
                </div>
              )}
              {step === 3 && (
                <div
                  className={`footer-button ${imageFace?.filePathInServer && !imageTongueTopError && !imageTongueBottomError && !imageFaceError ? 'primary' : 'disabled'} ${model}`}
                  onClick={onOk}
                >
                  确定
                </div>
              )}
            </div>
          </div>
        </Spin>
      </PureModal>
    )
  );
};

export default LookModal;
