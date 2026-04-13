import { Modal, ModalProps } from 'antd';
import React, { ReactNode } from 'react';
import './index.less';

const PureModal = ({
  onOk,
  onCancel,
  children,
  open = true,
  isDetail = false,
  footer,
  ...restProps
}: {
  onOk?: () => void;
  onCancel?: () => void;
  children?: ReactNode;
  open?: boolean;
  isDetail?: boolean;
  footer?: boolean;
} & Omit<ModalProps, 'open' | 'onOk' | 'onCancel' | 'footer'>) => {
  return (
    <Modal
      {...restProps}
      open={open}
      className={`pureModal ${isDetail ? 'detailModal' : ''} ${!footer ? 'pureModalNoFooter' : ''} ${restProps.className}`}
      footer={footer}
      onCancel={onCancel}
      onOk={onOk}
    >
      {children}
    </Modal>
  );
};

export default PureModal;
