import { useEffect, forwardRef, useImperativeHandle, useRef } from 'react';

import './index.less';

export type PartsType = {
  color: string;
  imgUrl: string;
  partCode: string;
  partName: string;
  imgUrlDefault?: string;
  imgUrlColor?: string;
  partsList?: {
    color: string;
    imgUrl: string;
    partCode: string;
    partName: string;
  }[];
}

interface BodyCanvasProps {
  // 全身图 canvas ID
  allCanvasId: string;
  // 颜色图 canvas ID
  colorCanvasId: string;
  // 体位数据图
  parts: PartsType[];
  // 全身图图片地址
  allImageUrl: string;
  // 颜色图图片地址
  colorImageUrl: string;
  // 点击颜色图时的回调，返回颜色值匹配到的部位数据
  onColorClick?: (item: PartsType) => void;
}

export interface SuperCanvasRef {
  // 重置到初始图片
  resetCanvas: () => void;
}

const BodyCanvas = forwardRef<SuperCanvasRef, BodyCanvasProps>((props, ref) => {
  const { allCanvasId, colorCanvasId, parts, allImageUrl, colorImageUrl, onColorClick } = props;

  // 使用 ref 追踪当前图片 URL，用于防止旧图片覆盖新图片
  const currentAllImageUrlRef = useRef(allImageUrl);
  const currentColorImageUrlRef = useRef(colorImageUrl);

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    resetCanvas: () => {
      drawImageToCanvas(allCanvasId, allImageUrl, allImageUrl);
      drawImageToCanvas(colorCanvasId, colorImageUrl, colorImageUrl);
    },
  }));

  useEffect(() => {
    // 更新当前的图片 URL
    currentAllImageUrlRef.current = allImageUrl;
    currentColorImageUrlRef.current = colorImageUrl;

    // 设置canvas的实际分辨率以适配高清屏幕
    setupCanvasResolution(allCanvasId);
    setupCanvasResolution(colorCanvasId);

    // 绘制两个 canvas，传入期望的图片 URL
    drawImageToCanvas(allCanvasId, allImageUrl, allImageUrl);
    drawImageToCanvas(colorCanvasId, colorImageUrl, colorImageUrl);

    // 为颜色 canvas 添加点击事件监听
    const colorCanvas = document.getElementById(colorCanvasId);
    if (colorCanvas) {
      colorCanvas.addEventListener('click', handleCanvasClick);
    }

    // 清理函数
    return () => {
      if (colorCanvas) {
        colorCanvas.removeEventListener('click', handleCanvasClick);
      }
    };
  }, [JSON.stringify(parts), allCanvasId, colorCanvasId, allImageUrl, colorImageUrl]);

  // 设置canvas的实际分辨率以适配高清屏幕
  const setupCanvasResolution = (canvasId: string) => {
    const canvas: any = document.getElementById(canvasId);
    if (!canvas) return;

    // 获取CSS显示尺寸
    const rect = canvas.getBoundingClientRect();
    const displayWidth = rect.width;
    const displayHeight = rect.height;

    // 获取设备像素比，用于支持高清屏幕
    const dpr = window.devicePixelRatio || 1;

    // 设置canvas的实际分辨率（考虑设备像素比）
    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;

    // 缩放绘图上下文以匹配设备像素比
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }
  };

  // 绘制图片到 canvas
  const drawImageToCanvas = async (canvasId: string, imgSrc: string, expectedImgSrc?: string) => {
    try {
      const canvas: any = document.getElementById(canvasId);
      if (!canvas) {
        console.error(`Canvas with id "${canvasId}" not found`);
        return;
      }
      const ctx = canvas.getContext('2d');

      // 异步加载图片
      const img: any = await loadImage(imgSrc);

      // 检查是否应该继续绘制（防止旧图片覆盖新图片）
      // 如果提供了期望的图片 URL，则比对当前 ref 中的 URL
      if (expectedImgSrc) {
        const currentExpectedUrl = canvasId === allCanvasId
          ? currentAllImageUrlRef.current
          : currentColorImageUrlRef.current;

        if (currentExpectedUrl !== expectedImgSrc) {
          console.log(`Canvas "${canvasId}" 绘制已取消，期望: ${expectedImgSrc}, 当前: ${currentExpectedUrl}`);
          return;
        }
      }

      // 获取CSS显示尺寸
      const rect = canvas.getBoundingClientRect();

      // 使用高质量的图像平滑算法
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 清除上一次绘制的内容
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // 将图片绘制到canvas上，使用CSS显示尺寸（因为ctx已经scaled了）
      ctx.drawImage(img, 0, 0, rect.width, rect.height);
    } catch (error) {
      console.error('图片加载失败:', error);
    }
  };

  // 图片预加载工具函数
  const loadImage = (src: string) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      // 设置 crossOrigin 属性以允许跨域图片访问
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  };

  // 处理 canvas 点击事件，获取点击位置的颜色值
  const handleCanvasClick = (event: MouseEvent) => {
    const canvas = event.target as HTMLCanvasElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 获取 canvas 的边界矩形
    const rect = canvas.getBoundingClientRect();

    // 计算点击位置相对于 canvas 显示区域的坐标
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    // 计算缩放比例（canvas 实际尺寸 vs 显示尺寸）
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    // 转换为 canvas 实际坐标
    const x = Math.floor(clickX * scaleX);
    const y = Math.floor(clickY * scaleY);

    // 获取点击位置的像素数据 (r, g, b, a)
    const imageData = ctx.getImageData(x, y, 1, 1);
    const pixel = imageData.data;

    const r = pixel[0];
    const g = pixel[1];
    const b = pixel[2];

    // 转换为十六进制颜色值
    const hexColor = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;

    console.log('十六进制颜色值:', parts, hexColor);

    // 调用回调函数
    if (onColorClick) {
      // console.log(hexColor);
      const item: PartsType | undefined = parts.find((v: PartsType) => v.color === hexColor);
      if (item) {
        onColorClick(item);
        // 渲染成点击的那张图（不需要验证，因为这是用户主动点击）
        drawImageToCanvas(allCanvasId, item?.imgUrl);
        console.log(item);
        // setTimeout(() => {
        //   drawImageToCanvas(colorCanvasId, allImageUrl);
        // }, 1000);
      }
    }
  };

  return (
    <div className="super-canvas-wrap">
      {/* <div style={{ position: 'absolute', top: 0, left: 0, width: 14, height: 14, backgroundColor: hexColor, border: '1px solid #000' }}></div> */}
      <canvas className="super-canvas-all" id={allCanvasId} />
      <canvas className="super-canvas-color" id={colorCanvasId} />
    </div>
  );
});

BodyCanvas.displayName = 'BodyCanvas';

export default BodyCanvas;
