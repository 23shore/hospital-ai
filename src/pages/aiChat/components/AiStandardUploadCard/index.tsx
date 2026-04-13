// AI诊室-上传病历
import { getThemeImg } from '@/pages/aiChat/theme';
import React, { useEffect, useRef } from 'react';
import { message, Upload, notification } from 'antd';
import type { UploadProps } from 'antd';
import UserAvatar from '@/components/UserAvatar';
import { InboxOutlined } from '@ant-design/icons';
import { useModel } from '@/hooks';
import './index.less';
import { isImageFileLocal, isPdfFileLocal } from '@/utils/common';
// import shibie from '@/assets/image/AIChat/shibie.png';
// import shenfang from '@/assets/image/AIChat/shenfang.png';
// import wenda from '@/assets/image/AIChat/wenda.png';

export default function AiStandardUploadCard({
  onFileListChange,
  type,
}: {
  // onFileUploaded?: (file: File, response?: any) => void;
  onFileListChange?: (fileList: File[]) => void;
  type?: string;
}) {
  const [model] = useModel();

  const themeImg = getThemeImg();

  const { Dragger } = Upload;

  const [api, contextHolder] = notification.useNotification();

  // 文件列表ref
  const fileListRef = useRef<File[]>([]);
  // 防抖定时器ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 错误提示标志，防止多次弹窗
  const errorShownRef = useRef<boolean>(false);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      // 重置错误提示标志
      errorShownRef.current = false;
    };
  }, []);

  // 文件上传前的校验
  const beforeUpload = (file: File, fileList?: File[]) => {
    // 如果已经显示过错误，直接返回false
    if (errorShownRef.current) {
      return false;
    }

    // 如果有多个文件，需要校验所有文件
    const filesToCheck = fileList || [file];

    // 先统计当前已上传的文件
    const currentFileList = fileListRef.current;
    const currentPdfCount = currentFileList.filter((f: File) => isPdfFileLocal(f.name)).length;
    const currentImageCount = currentFileList.filter((f: File) => isImageFileLocal(f.name)).length;

    // 统计新选择的文件
    let newPdfCount = 0;
    let newImageCount = 0;
    let errorMessage = '';

    // 检查所有文件的类型和大小
    for (const f of filesToCheck) {
      const isImage = isImageFileLocal(f.name);
      const isPdf = isPdfFileLocal(f.name);

      // 检查文件类型
      if (!isImage && !isPdf) {
        errorMessage = '只支持 JPG/PNG/PDF 格式的文件！';
        break;
      }

      // 检查文件大小
      const fileSizeMB = f.size / 1024 / 1024;
      if (isImage && fileSizeMB > 20) {
        errorMessage = '图片文件大小不能超过 20MB！';
        break;
      }
      if (isPdf && fileSizeMB > 20) {
        errorMessage = 'PDF文件大小不能超过 20MB！';
        break;
      }

      // 统计新文件数量
      if (isPdf) {
        newPdfCount += 1;
      }
      if (isImage) {
        newImageCount += 1;
      }
    }

    // 如果有错误，显示错误信息并返回false
    if (errorMessage) {
      errorShownRef.current = true;
      api.error({
        message: errorMessage,
      });
      // 重置标志的定时器
      setTimeout(() => {
        errorShownRef.current = false;
      }, 100);
      return false;
    }

    // 检查总数是否超出限制
    if (currentPdfCount + newPdfCount > 1) {
      errorShownRef.current = true;
      api.error({
        message: '最多只能上传1个PDF文件！',
      });
      // 重置标志的定时器
      setTimeout(() => {
        errorShownRef.current = false;
      }, 100);
      return false;
    }

    if (currentImageCount + newImageCount > 4) {
      errorShownRef.current = true;
      api.error({
        message: '最多只能上传4张图片！',
      });
      // 重置标志的定时器
      setTimeout(() => {
        errorShownRef.current = false;
      }, 100);
      return false;
    }

    return true;
  };

  // 自定义上传函数
  const customRequest: UploadProps['customRequest'] = async options => {
    const { file, onSuccess, onError } = options;

    try {
      // 使用ref来确保获取最新的文件列表
      const currentFileList = fileListRef.current;
      const newFileList = [...currentFileList, file as File];

      // 更新ref
      fileListRef.current = newFileList;

      // 清除之前的定时器
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // 设置新的定时器，延迟触发回调
      debounceTimerRef.current = setTimeout(() => {
        // 回传给父组件
        onFileListChange?.(newFileList);
      }, 100); // 100ms延迟，确保所有文件都已处理

      onSuccess?.('ok');
    } catch (error) {
      console.error('处理失败:', error);
      onError?.(error as Error);
      message.error('文件处理失败');
    }
  };

  return (
    <>
      <div className={`ai-standard-upload-card ${model}`}>
        {contextHolder}
        <div className="aicAvatar">
          <UserAvatar src={themeImg.robotAvatar} size={56} />
          <div className="aicTitle">{type?.includes('#1') ? '欢迎使用病历质控智能问答助手' : '智能审方'}</div>
        </div>
        <div className="aicContent">
          <div className="aicContentText">
            {type?.includes('#1')
              ? '我可以帮您分析病历中的质控问题，提供专业的医疗文书建议！'
              : '上传门诊病历，AI自动识别内容并进行质控分析，标注异常部分并提供专业意见'}
          </div>

          <div className="aicContentUpload">
            <Dragger showUploadList={false} beforeUpload={beforeUpload} customRequest={customRequest} maxCount={1}>
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">
                拖拽文件或<span className="upload-text">点击上传</span>
              </p>
              <p className="ant-upload-hint">请上传不超过20MB的pdf/jpg/png文件</p>
            </Dragger>
          </div>
        </div>
      </div>
      {/* {type?.includes('#2') && (
        <div className="tip-cards">
          <div className="tip-card">
            <div className="tip-card-title">
              <img src={shibie} alt="" />
              智能识别
            </div>
            <div className="tip-card-tips">精准识别PDF和图片格式病历，提取关键信息，准确率高达98%</div>
          </div>
          <div className="tip-card">
            <div className="tip-card-title">
              <img src={shenfang} alt="" />
              专业审方
            </div>
            <div className="tip-card-tips">基于医疗知识库和大模型技术，对病历内容进行多维度质控分析</div>
          </div>
          <div className="tip-card">
            <div className="tip-card-title">
              <img src={wenda} alt="" />
              智能问答
            </div>
            <div className="tip-card-tips">针对病历内容进行智能问答，提供专业医学建议和用药指导</div>
          </div>
        </div>
      )} */}
    </>
  );
}
