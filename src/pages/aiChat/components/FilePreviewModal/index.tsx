import React, { useEffect, useState } from 'react';
import { Modal, Image, Button } from 'antd';
import './index.less';
import { isImageFile } from '@/utils/common';

export default function FilePreviewModal({
  visible,
  file,
  onClose,
}: {
  visible: boolean;
  file: any | null;
  onClose: () => void;
}) {
  const isImage = isImageFile(file?.fileType || '');
  const [fileURL, setFileURL] = useState<string>('');

  useEffect(() => {
    getFile(file);
  }, [file]);

  const getFile = async (file: any) => {
    if (file && file.fileId) {
      if (isImage) {
        setFileURL(file.filePathInServer);
      } else {
        pdfRender(file);
      }
    }
  };

  const pdfRender = async (file: any) => {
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
    setFileURL(url);
  };

  return (
    <Modal
      className="file-preview-modal"
      title={null}
      open={visible}
      width="auto"
      onCancel={onClose}
      closable={false}
      centered
      footer={[
        <Button key="close" onClick={onClose}>
          关闭
        </Button>,
      ]}
    >
      <div className="file-preview-content">
        {
          isImage && (
            <div className="image-preview">
              <Image
                src={fileURL}
                alt={file?.fileName || ''}
                style={{ maxWidth: '100%', maxHeight: '70vh' }}
                preview={false}
              />
            </div>
          )
        }
        {
          !isImage && (
            <div className="pdf-preview">
              <iframe
                src={fileURL}
                title={file?.fileName || ''}
              />
            </div>
          )
        }
      </div>
    </Modal>
  );
}
