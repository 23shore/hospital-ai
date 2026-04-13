import React, { useState, useCallback, forwardRef, useImperativeHandle, useRef } from 'react';
import Cropper from 'react-easy-crop';
import { Button } from 'antd';
import './imageCropper.less';

interface ImageCropperProps {
  image: string; // 图片base64或url
  onConfirm: (croppedImage: string) => void;
  onCancel: () => void;
  loading?: boolean; // 上传加载状态
}

const ImageCropper = forwardRef<any, ImageCropperProps>(({ image, onConfirm, onCancel, loading = false }, ref) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanLineProgress, setScanLineProgress] = useState(0);
  const [scanStartTime, setScanStartTime] = useState(0);
  const animationRef = useRef<number | null>(null);

  const onCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  // 开始扫描动画
  const startScanAnimation = () => {
    setIsScanning(true);
    setScanLineProgress(0.5); // 从中间开始
    setScanStartTime(Date.now());

    const animate = () => {
      // 扫描线从中间开始，在10%-90%之间快速来回移动
      const time = (Date.now() - scanStartTime) / 1000; // 从开始时间计算经过的秒数
      const scanProgress = Math.abs(Math.sin(time * 1.2)) * 0.8 + 0.1; // 在10%-90%之间移动，速度更快
      setScanLineProgress(scanProgress);

      // 继续动画
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  // 停止扫描动画（由父组件调用）
  const stopScanAnimation = () => {
    const minScanDuration = 1000; // 最少扫描3秒
    const elapsed = Date.now() - scanStartTime;

    if (elapsed < minScanDuration) {
      // 如果还没到最少扫描时间，延迟停止
      const remainingTime = minScanDuration - elapsed;
      setTimeout(() => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
          animationRef.current = null;
        }
        setIsScanning(false);
        setScanLineProgress(0);
      }, remainingTime);
    } else {
      // 已经扫描足够时间，立即停止
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      setIsScanning(false);
      setScanLineProgress(0);
    }
  };

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    stopScanAnimation,
  }));

  // 创建裁剪后的图片
  const createCroppedImage = async () => {
    try {
      // 开始扫描动画
      startScanAnimation();

      // 立即进行图片裁剪，不等待
      const croppedImage = await getCroppedImg(image, croppedAreaPixels);
      console.error('croppedImage:', croppedImage);

      // 将裁剪后的图片传递给父组件，由父组件处理上传和分析
      onConfirm(croppedImage);

      // 注意：扫描动画不会在这里停止，需要父组件调用stopScanAnimation来停止
    } catch (e) {
      console.error('裁剪失败:', e);
      stopScanAnimation();
    }
  };

  return (
    <div className="image-cropper">
      <div className="cropper-container">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={300 / 400} // 固定宽高比
          cropSize={{ width: 300, height: 400 }} // 固定裁剪区域大小
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
          showGrid={false}
          objectFit="contain" // 初始将原图完整置中显示
          zoomWithScroll // 保留手势/滚轮缩放
          restrictPosition
        />

        {/* 扫描动画层 */}
        {isScanning && (
          <div className="scan-animation">
            <div className="scan-ellipse">
              <div className="scan-cover-top" style={{ height: `${scanLineProgress * 100}%` }} />
              <div className="scan-cover-bottom" style={{ height: `${(1 - scanLineProgress) * 100}%` }} />
              <div className="scan-line" style={{ top: `${scanLineProgress * 100}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* 底部按钮 */}
      <div className="cropper-footer">
        <Button type="default" onClick={onCancel} size="large" className="btn-cancel" disabled={loading}>
          取消
        </Button>
        <Button
          type="default"
          onClick={createCroppedImage}
          size="large"
          className="btn-confirm"
          loading={loading}
          disabled={loading}
        >
          确定
        </Button>
      </div>
    </div>
  );
});

// 裁剪图片的工具函数
const getCroppedImg = (imageSrc: string, pixelCrop: any): Promise<string> => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('无法获取canvas context'));
        return;
      }

      // 设置canvas大小为裁剪区域大小
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      // 绘制裁剪后的图片
      ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, pixelCrop.width, pixelCrop.height);

      // 转换为base64
      canvas.toBlob(
        blob => {
          if (!blob) {
            reject(new Error('Canvas转换失败'));
            return;
          }
          const reader = new FileReader();
          reader.readAsDataURL(blob);
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
        },
        'image/jpeg',
        0.95
      );
    };
    image.onerror = () => {
      reject(new Error('图片加载失败'));
    };
  });
};

export default ImageCropper;
