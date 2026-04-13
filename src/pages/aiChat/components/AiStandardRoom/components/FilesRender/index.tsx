// 文件渲染器
import React, { useEffect, useState } from 'react';
import { Image, Modal, message } from 'antd';
import { SafetyOutlined } from '@ant-design/icons';
import { getThemeImg } from '@/pages/aiChat/theme';
import { useSearchParams } from 'umi';
import { formatFileSize, isImageFileLocal, isPdfFileLocal } from '@/utils/common';
import './index.less';

import iconSafe from '@/assets/image/AIChat/icon_safe.png';

export default function FilesRender({ value }: { value: File[] }) {
  const [searchParams] = useSearchParams();

  const [model, setModel] = useState<string>('');

  const themeImg = getThemeImg();

  // 文件列表
  const [fileListImage, setFileListImage] = useState<File[]>([]);
  const [fileListPdf, setFileListPdf] = useState<File[]>([]);

  // 预览状态
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    console.log('value', value);
    // 遍历处理value，如果对象是File
    if (Array.isArray(value) && value.length > 0) {
      // 检查是否为本地File对象
      const isLocalFiles = value.every(item => item instanceof File);

      if (isLocalFiles) {
        // 本地File对象处理
        // 本地图片转成base64 ,src 为base64
        const newFileListImage = value.map((file: File) => {
          if (isImageFileLocal(file.name)) {
            const reader = new FileReader();
            reader.onload = e => {
              const base64 = e.target?.result as string;
              return { ...file, src: base64 };
            };
            reader.readAsDataURL(file);
          }
          return file;
        });
        setFileListImage(newFileListImage?.filter((file: File) => isImageFileLocal(file.name)));
        // setFileListImage(value.filter((file: File) => isImageFileLocal(file.name)));
        setFileListPdf(value.filter((file: File) => isPdfFileLocal(file.name)));
      } else {
        // 服务器返回的文件对象处理
        setFileListImage(value.filter((file: any) => isImageFileLocal(file.fileName)));
        setFileListPdf(value.filter((file: any) => isPdfFileLocal(file.fileName)));
      }
    }
  }, [value]);

  // 监听主题切换
  useEffect(() => {
    const paramsModel = searchParams.get('model') || 'lingShan';
    setModel(paramsModel);
  }, [searchParams.get('model')]);

  // 处理PDF预览
  const handlePdfPreview = (file: File) => {
    const url = URL.createObjectURL(file);
    // 在新窗口打开PDF
    window.open(url, '_blank');
  };

  // 处理服务器PDF预览
  const handleServerPdfPreview = async (file: any) => {
    setPreviewLoading(true);
    message.loading('正在加载PDF文件...', 0);

    try {
      const response = await fetch(file.filePathInServer, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('文件下载失败');
      }

      // 推断文件名
      const contentDisposition = response.headers.get('content-disposition') || '';
      const dispositionMatch = contentDisposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i);
      let filename = file?.fileName || 'document.pdf';
      if (dispositionMatch) {
        const encodedName = dispositionMatch[1] || dispositionMatch[2];
        if (encodedName) {
          try {
            filename = decodeURIComponent(encodedName.replace(/\+/g, '%20'));
          } catch {
            filename = encodedName;
          }
        }
      }
      if (!/\.pdf$/i.test(filename)) {
        filename = `${filename}.pdf`;
      }

      // 强制使用 PDF MIME 类型，避免无扩展/无法预览
      const arrayBuffer = await response.arrayBuffer();
      const pdfBlob = new Blob([arrayBuffer], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(pdfBlob);

      // 使用 HTML 包裹，提升不同浏览器的预览兼容性
      const previewWindow = window.open('', '_blank');
      if (previewWindow) {
        const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${filename}</title>
  <style>html,body{margin:0;height:100%;background:#1e1e1e}</style>
</head>
<body>
  <embed src="${url}" type="application/pdf" width="100%" height="100%" />
</body>
</html>`;
        previewWindow.document.open();
        previewWindow.document.write(html);
        previewWindow.document.close();
        message.destroy();
        message.success('PDF文件已在新窗口打开');
      } else {
        // 新窗口被阻止，降级处理为直接打开 blob URL
        window.open(url, '_self');
        message.destroy();
        message.success('PDF文件已打开');
      }

      // 延迟释放 URL，避免用户尚未查看完毕
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 60000);
    } catch (error) {
      console.error('PDF预览失败:', error);
      message.destroy();
      message.error('PDF预览失败，正在下载文件...');

      // 降级下载，附带文件名与扩展名
      const a = document.createElement('a');
      a.href = file.filePathInServer;
      const fallbackName = /\.pdf$/i.test(file?.fileName) ? file.fileName : `${file?.fileName || 'document'}.pdf`;
      a.download = fallbackName;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setPreviewLoading(false);
    }
  };

  // 关闭预览
  const handlePreviewClose = () => {
    setPreviewVisible(false);
    setPreviewImage('');
  };

  return (
    <div className={`files-render-wrap-container ${model}`}>
      <div className="files-render-wrap">
        <div className="titleBar">
          <div className="data">共{value.length}个文件</div>
          <img src={iconSafe} alt="" className="iconSafe" />
          <div className="safeTag">
            <SafetyOutlined />
            <span>隐私保护</span>
          </div>
        </div>
        <div className="content">
          <div className="file-list">
            {fileListImage.map((item: any, index: number) => {
              const isLocal = item instanceof File;
              const src = isLocal ? URL.createObjectURL(item) : item.filePathInServer;
              const name = isLocal ? item.name : item.fileName;

              return (
                <div
                  className="item-img"
                  key={isLocal ? index : item.fileId}
                  // onClick={() => isLocal && handleImagePreview(item)}
                  style={{ cursor: 'pointer' }}
                >
                  <Image
                    src={src}
                    alt={name}
                    // preview={!isLocal} // 本地文件使用自定义预览
                  />
                </div>
              );
            })}
          </div>
          {fileListPdf.map((item: any, index: number) => {
            const isLocal = item instanceof File;
            const name = isLocal ? item.name : item.fileName;
            const size = isLocal ? item.size : item.fileSize;

            return (
              <div
                className="file-list-bottom"
                key={isLocal ? index : item.fileId}
                onClick={() => {
                  if (isLocal) {
                    handlePdfPreview(item);
                  } else if (!previewLoading) {
                    // 服务器文件的处理逻辑
                    handleServerPdfPreview(item);
                  }
                }}
                style={{
                  cursor: previewLoading ? 'not-allowed' : 'pointer',
                  opacity: previewLoading ? 0.6 : 1,
                }}
              >
                <img src={themeImg.filePdf} alt="" className="file-list-bottom-icon" />
                <div className="file-list-bottom-content">
                  <div>{name}</div>
                  <span>{formatFileSize(size)}</span>
                </div>
                {previewLoading && (
                  <div className="loading-indicator">
                    <div className="loading-spinner" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 图片预览模态框 */}
      <Modal
        open={previewVisible}
        footer={null}
        onCancel={handlePreviewClose}
        width="600px"
        title="文件预览"
        style={{ top: 20 }}
      >
        <div style={{ width: '100%', height: '500px' }}>
          <img alt="预览" style={{ width: '100%', height: '100%', objectFit: 'contain' }} src={previewImage} />
        </div>
      </Modal>
    </div>
  );
}
