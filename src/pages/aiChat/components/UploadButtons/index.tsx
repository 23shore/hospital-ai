// AI诊室-上传附件按钮（最多上传4张图片，最大10M + 1个pdf文件，最大20M）
import React, { useRef, useEffect, useMemo } from 'react';
import { message, Upload } from 'antd';
import { uploadForPc } from '@/services/AIChat';
import { isImageFile, isPdfFile } from '@/utils/common';
import './index.less';

// 素材
import uploadFile from '@/assets/image/AIChat/uploadFile.png';
import uploadImg from '@/assets/image/AIChat/uploadImg.png';

export default function UploadButtons(props: {
  value: File[];
  pdfMaxCount?: number;
  pdfMaxSize?: number; // 单位是 M，默认20M
  imageMaxCount?: number;
  imageMaxSize?: number; // 单位是 M，默认10M
  // 选择回调
  onCallback: (fileList: File[]) => void;
}) {
  const { value, pdfMaxCount = 1, pdfMaxSize = 20, imageMaxCount = 4, imageMaxSize = 10, onCallback } = props;

  // 防抖定时器
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 临时存储收集到的有效文件
  const pendingFilesRef = useRef<File[]>([]);

  // 清理定时器和临时存储
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      // 清空临时存储
      pendingFilesRef.current = [];
    };
  }, []);

  // 验证文件大小（PDF最大20MB）
  const validateFileSizePdf = (file: File) => {
    const maxPdfSize = pdfMaxSize * 1024 * 1024; // 20MB

    let isSuccessPDF: boolean = true;
    if (file.type === 'application/pdf' && file.size > maxPdfSize) {
      message.error(`PDF文件大小不能超过${pdfMaxSize}MB`);
      isSuccessPDF = false;
    }

    return isSuccessPDF;
  };

  // 验证文件大小（图片最大10MB）
  const validateFileSizeImage = (file: File) => {
    const maxImageSize = imageMaxSize * 1024 * 1024; // 10MB

    let isSuccessImage: boolean = true;
    if (file.size > maxImageSize) {
      message.error(`图片文件大小不能超过${imageMaxSize}MB`);
      isSuccessImage = false;
    }
    return isSuccessImage;
  };

  // 处理PDF文件上传 - beforeUpload
  const handlePdfBeforeUpload = (file: File) => {
    return validateFileSizePdf(file);
  };

  // PDF文件上传处理
  const handlePdfUpload = async (file: File) => {
    // TODO:上传接口，上传file
    message.loading('上传中...', 0);
    const response = await uploadForPc([file]);
    message.destroy();
    const filesToUploadFiles = response.filter((item: any) => item.resultCode === '0').map((item: any) => item.resultObject);
    onCallback([...value, ...filesToUploadFiles]);
    message.success('成功上传PDF文件');
  };

  // 统一上传收集到的图片文件
  const uploadCollectedImages = async () => {
    if (pendingFilesRef.current.length > 0) {
      const currentImageCount = value.filter((file: any) => isImageFile(file.fileType)).length;
      const remainingSlots = imageMaxCount - currentImageCount;

      // 只取剩余可上传的数量
      const filesToUpload: File[] = pendingFilesRef.current.slice(0, remainingSlots);

      if (filesToUpload.length > 0) {
        message.loading('上传中...', 0);
        // TODO:上传接口，只上传filesToUpload
        const response = await uploadForPc(filesToUpload);
        message.destroy();

        const filesToUploadFiles = response.filter((item: any) => item.resultCode === '0').map((item: any) => item.resultObject);
        onCallback([...value, ...filesToUploadFiles]);
        message.success(`成功上传${filesToUploadFiles.length}张图片`);

        // 如果有文件被截断，提示用户
        if (pendingFilesRef.current.length > remainingSlots) {
          message.info(`您选择了${pendingFilesRef.current.length}张图片，但只能再上传${remainingSlots}张，已处理前${remainingSlots}张`);
        }
      }

      // 清空临时存储
      pendingFilesRef.current = [];
    }
  };

  // 图片文件上传处理 - beforeUpload
  const handleImageBeforeUpload = (file: File) => {
    const currentImageCount = value.filter((file: any) => isImageFile(file.fileType)).length;

    // 检查是否已达上限
    if (currentImageCount >= imageMaxCount) {
      message.warning(`已达到图片文件上传上限(${imageMaxCount}张)`);
      return false;
    }

    return validateFileSizeImage(file);
  };

  // 收集通过验证的图片文件
  const handleImageUpload = (file: File) => {
    // 将通过验证的文件添加到临时存储
    pendingFilesRef.current.push(file);

    // 清除之前的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // 设置新的定时器，延迟执行统一上传
    debounceTimerRef.current = setTimeout(() => {
      uploadCollectedImages();
    }, 100); // 100ms 延迟

    return false; // 阻止默认上传行为
  };

  // 获取当前文件统计信息
  const { pdfCount, imageCount } = useMemo(() => {
    return {
      pdfCount: value.filter((file: any) => isPdfFile(file.fileType)).length,
      imageCount: value.filter((file: any) => isImageFile(file.fileType)).length,
    };
  }, [value]);

  // 计算还能选择的文件数量
  const remainingPdfCount = Math.max(0, pdfMaxCount - pdfCount);
  const remainingImageCount = Math.max(0, imageMaxCount - imageCount);

  return (
    <div className="upload-prefix-wrap">
      <div className={`prefix-item ${remainingPdfCount === 0 ? 'disabled' : ''}`}>
        <Upload
          accept="application/pdf"
          disabled={remainingPdfCount === 0}
          beforeUpload={handlePdfBeforeUpload}
          customRequest={({ file }) => handlePdfUpload(file as File)}
          showUploadList={false}
          multiple={false}
        >
          <img
            src={uploadFile}
            alt=""
            title={remainingPdfCount === 0 ? `已达到PDF病例文件上传上限(${pdfMaxCount}个)` : `还可以上传${remainingPdfCount}个PDF病例文件`}
          />
        </Upload>
      </div>
      <div className={`prefix-item ${remainingImageCount === 0 ? 'disabled' : ''}`}>
        <Upload
          accept="image/*"
          disabled={remainingImageCount === 0}
          beforeUpload={handleImageBeforeUpload}
          customRequest={({ file }) => handleImageUpload(file as File)}
          showUploadList={false}
          multiple
        >
          <img
            src={uploadImg}
            alt=""
            title={remainingImageCount === 0 ? `已达到病例图片文件上传上限(${imageMaxCount}张)` : `还可以上传${remainingImageCount}张病例图片`}
          />
        </Upload>
      </div>
    </div>
  );
}
