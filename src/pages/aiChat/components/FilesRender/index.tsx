// 文件渲染器
import React, { useEffect, useState } from 'react';
import { Image } from 'antd';
import { SafetyOutlined } from '@ant-design/icons';
import { getThemeImg } from '@/pages/aiChat/theme';
import { formatFileSize, isImageFile, isPdfFile } from '@/utils/common';
import { useModel } from '@/hooks';
import FilePreviewModal from '../FilePreviewModal';
import './index.less';

import iconSafe from '@/assets/image/AIChat/icon_safe.png';

export default function FilesRender({ value }: {
  value: File[];
}
) {
  // 模型
  const [model] = useModel();

  const themeImg = getThemeImg();

  // 文件列表
  const [fileListImage, setFileListImage] = useState<File[]>([]);
  const [fileListPdf, setFileListPdf] = useState<File[]>([]);


  // 文件预览
  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  useEffect(() => {
    console.log('value', value);
    if (Array.isArray(value) && value.length > 0) {
      setFileListImage(value.filter((file: any) => isImageFile(file.fileType)));
      setFileListPdf(value.filter((file: any) => isPdfFile(file.fileType)));
    }
  }, [value]);

  const onViewFile = (file: any) => {
    setPreviewVisible(true);
    setCurrentFile(file);
  };

  const handleClosePreview = () => {
    setPreviewVisible(false);
    setCurrentFile(null);
  };

  return (
    <div className={`files-render-wrap-container ${model}`}>
      <div className="files-render-wrap">
        <div className="titleBar">
          <div className="data">
            共{fileListImage.length > 0 ? `${fileListImage.length}张图片` : ''}  {fileListPdf.length > 0 ? `${fileListPdf.length}个文件` : ''}
          </div>
          <img src={iconSafe} alt="" className="iconSafe" />
          <div className="safeTag">
            <SafetyOutlined />
            <span>隐私保护</span>
          </div>
        </div>
        <div className="content">
          <div className="file-list">
            {
              fileListImage.map((item: any) => {
                return (
                  <div className="item-img" key={item.fileId}>
                    <Image src={item.filePathInServer} alt="" />
                  </div>
                );
              })
            }
          </div>
          {
            fileListPdf.map((item: any) => {
              return (
                <div
                  className="file-list-bottom"
                  key={item.fileId}
                  onClick={() => onViewFile(item)}
                >
                  <img src={themeImg.filePdf} alt="" className="file-list-bottom-icon" />
                  <div className="file-list-bottom-content">
                    <div>{item.fileName}</div>
                    <span>{formatFileSize(item.fileSize)}</span>
                  </div>
                </div>
              );
            })
          }

        </div>
      </div>

      {/* 文件预览模态框 */}
      <FilePreviewModal
        visible={previewVisible}
        file={currentFile}
        onClose={handleClosePreview}
      />
    </div>
  );
}
