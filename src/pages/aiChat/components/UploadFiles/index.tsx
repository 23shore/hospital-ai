// AI诊室-上传的附件渲染与预览、删除等操作（最多上传4张图片 + 1个pdf文件）
import React, { useState } from 'react';
import './index.less';
import { Tooltip } from 'antd';
import { CloseCircleFilled, ExpandAltOutlined } from '@ant-design/icons';
import FilePreviewModal from '../FilePreviewModal';
import { formatFileSize, isImageFile } from '@/utils/common';
import { useModel } from '@/hooks';

// 素材
import { getThemeImg } from '@/pages/aiChat/theme';

export default function UploadFiles(props: {
  value: File[];
  // 选择回调
  onCallback: (fileList: File[]) => void;
}) {
  const { value, onCallback } = props;
  const [model] = useModel();
  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const themeImg = getThemeImg();

  const onDelete = (item: File) => {
    const newFileList = value.filter(file => file !== item);
    onCallback(newFileList);
  };

  const onPreview = (item: File) => {
    console.log('预览', item);
    setCurrentFile(item);
    setPreviewVisible(true);
  };

  const handleClosePreview = () => {
    setPreviewVisible(false);
    setCurrentFile(null);
  };

  // 获取文件图标或缩略图
  const getFileIcon = (file: any) => {
    if (isImageFile(file.fileType)) {
      return file.filePathInServer;
    }
    return themeImg.filePdf;
  };

  return (
    <>
      <div className={`upload-files-wrap ${model}`} style={{ padding: value.length > 0 ? '16px 16px 0' : '0' }}>
        {
          value.map((item: any) => {
            return (
              <div className="file-item" key={item.fileId}>
                <div className="file-item-main">
                  <img
                    className={`img ${isImageFile(item.filePath) ? 'file-thumbnail' : ''}`}
                    // 图片文件的缩略图
                    src={getFileIcon(item)}
                    alt={item.fileName}
                  />
                  <div className="name">
                    <span className="name-text">{item.fileName}</span>
                    <span className="divider">|</span>
                    <span className="size">{formatFileSize(item.fileSize)}</span>
                  </div>
                </div>
                <div className="delete-btn" onClick={() => onDelete(item)}>
                  <CloseCircleFilled style={{ fontSize: 14 }} />
                </div>
                <Tooltip title={<div style={{ color: '#1C1C1E' }}>{item.fileName}</div>} color="#ffffff">
                  <div className="item-preview" onClick={() => onPreview(item)}>
                    <ExpandAltOutlined />点击预览
                  </div>
                </Tooltip>
              </div>
            );
          })
        }
      </div>

      {/* 文件预览模态框 */}
      <FilePreviewModal
        visible={previewVisible}
        file={currentFile}
        onClose={handleClosePreview}
      />
    </>
  );
}
