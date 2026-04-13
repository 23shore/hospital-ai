// AI诊室-上传病历（最多上传4张图片，最大10M + 1个pdf文件，最大20M）
import { getThemeImg } from '@/pages/aiChat/theme';
import React, { useEffect, useMemo, useState } from 'react';
import { Button, message, Upload } from 'antd';
import type { UploadProps } from 'antd';
import UserAvatar from '@/components/UserAvatar';
import { uploadForPc } from '@/services/AIChat';
import { isImageFile, isImageFileLocal, isPdfFile, isPdfFileLocal } from '@/utils/common';
import { useModel } from '@/hooks';

import './index.less';

export default function AiUploadCard(props: {
  value?: any[];
  pdfMaxCount?: number;
  pdfMaxSize?: number; // 单位是 M，默认20M
  imageMaxCount?: number;
  imageMaxSize?: number; // 单位是 M，默认10M
  onCallback?: (fileList: any[]) => void;
  maxCount?: number;
}) {
  const { value = [], pdfMaxCount = 1, pdfMaxSize = 20, imageMaxCount = 4, imageMaxSize = 10, onCallback, maxCount = 5 } = props;

  const [model] = useModel();

  const themeImg = getThemeImg();

  // 文件暂存
  const [fileList, setFileList] = useState<any[]>([]);

  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (JSON.stringify(value) !== JSON.stringify(fileList)) {
      setFileList(value);
    }
  }, [value]);

  // 获取当前文件统计信息
  const { remainingPdfCount, remainingImageCount, remainingCount } = useMemo(() => {
    const pdfCount = fileList.filter((file: any) => isPdfFile(file.fileType)).length;
    const imageCount = fileList.filter((file: any) => isImageFile(file.fileType)).length;
    const remainingPdfCount = Math.max(0, pdfMaxCount - pdfCount);
    const remainingImageCount = Math.max(0, imageMaxCount - imageCount);
    const remainingCount = Math.max(0, maxCount - fileList.length);
    return {
      remainingPdfCount,
      remainingImageCount,
      remainingCount,
    };
  }, [fileList]);

  // 文件上传前的校验
  const beforeUpload = (file: File) => {
    const isImage = isImageFileLocal(file.name);
    const isPdf = isPdfFileLocal(file.name);

    // 校验当前已上传的文件数量
    if (remainingCount <= 0) {
      message.error(`最多只能上传${maxCount}个文件！`);
      return false;
    }

    // 能否还能上传-pdf
    if (isPdf && remainingPdfCount <= 0) {
      message.error(`最多只能上传${pdfMaxCount}个PDF病例文件！`);
      return false;
    }
    // 能否还能上传-图片
    if (isImage && remainingImageCount <= 0) {
      message.error(`最多只能上传${imageMaxCount}张病例图片！`);
      return false;
    }

    // 检查文件类型
    if (!isImage && !isPdf) {
      message.error('只支持 JPG/PNG/PDF 格式的文件！');
      return false;
    }

    // 统计当前已上传的文件
    const currentImages = fileList.filter(v => v.fileType && ['image/jpeg', 'image/jpg', 'image/png'].includes(v.fileType));
    const currentPdfs = fileList.filter(v => v.fileType === 'application/pdf');

    // 验证图片限制
    if (isImage) {
      if (currentImages.length >= imageMaxCount) {
        message.error(`最多只能上传${imageMaxCount}张病例图片！`);
        return false;
      }

      const _imageMaxSize = file.size / 1024 / 1024 <= imageMaxSize; // 10MB
      if (!_imageMaxSize) {
        message.error(`病例图片大小不能超过 ${imageMaxSize}MB！`);
        return false;
      }
    }

    // 验证PDF限制
    if (isPdf) {
      if (currentPdfs.length >= pdfMaxCount) {
        message.error(`最多只能上传${pdfMaxCount}个PDF病例文件！`);
        return false;
      }

      const _pdfMaxSize = file.size / 1024 / 1024 <= pdfMaxSize; // 20MB
      if (!_pdfMaxSize) {
        message.error(`PDF病例文件大小不能超过 ${pdfMaxSize}MB！`);
        return false;
      }
    }

    return true;
  };

  // 自定义上传函数
  const customRequest: UploadProps['customRequest'] = async options => {
    const { file, onSuccess } = options;
    // 判断最多上传4张图片，最大10M + 1个pdf文件，最大20M

    // 调用上传接口
    setLoading(true);
    const response = await uploadForPc([file as File]);
    setLoading(false);

    const filesToUploadFiles = response.filter((item: any) => item.resultCode === '0').map((item: any) => item.resultObject);
    // 上传成功
    setFileList([...fileList, ...filesToUploadFiles]);
    onCallback?.(filesToUploadFiles);
    onSuccess?.('ok');
  };

  return (
    <div className={`aiConsultingRoomCard ${model}`}>
      <div className="aicAvatar">
        <UserAvatar src={themeImg.robotAvatar} size={56} />
        <div className="aicTitle">AI诊室</div>
      </div>
      <div className="aicContent">
        <div className="aicContentText">
          <div>为了给你更适合的健康建议，我可能会通过多轮提问，详细了解你的情况。</div>
          <div>你输入的信息越丰富（可按住说话，也可上传检查报告+描述病情和问题），我越能够全面了解，更快更准地给出建议~</div>
        </div>
        <div className="aicContentInput">例：8岁儿童，半夜咳嗽，持续一周，怎么办</div>
        <img className="cLine" src={themeImg.cLine} alt="" />
        <div className="aicContentUpload">
          <div className="upload-text">你也可以上传病历</div>
          <Upload
            customRequest={customRequest}
            showUploadList={false}
            accept=".pdf,.jpg,.jpeg,.png"
            beforeUpload={beforeUpload}
            disabled={loading}
            maxCount={1}
          >
            <Button loading={loading} type="link">
              上传病历
            </Button>
          </Upload>
        </div>
      </div>
    </div>
  );
}
