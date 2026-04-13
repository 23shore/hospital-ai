import './index.less';
import { Modal } from 'antd';
import React from 'react';

export default function ImagePreview(props: { visible: boolean; src: string; onImageClick?: () => void }) {
  const { visible, src, onImageClick } = props;
  const onClick = () => {
    onImageClick?.();
  };
  return (
    visible && (
      <Modal open={visible} className="image-preview" footer={false} onCancel={onClick}>
        <div className="imageTag">隐私保护</div>
        <img src={src} alt="preview" onClick={onClick} />
      </Modal>
    )
  );
}
