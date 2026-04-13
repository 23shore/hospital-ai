import { Modal, ModalProps } from 'antd';
import React, { ReactNode } from 'react';

const PureModal = ({
  onOk,
  onCancel,
  children,
  open = true,
  ...restProps
}: {
  onOk?: () => void;
  onCancel?: () => void;
  children?: ReactNode;
  open?: boolean;
} & Omit<ModalProps, 'open' | 'onOk' | 'onCancel'>) => {
  return (
    <Modal {...restProps} open={open} onCancel={onCancel} onOk={onOk}>
      {children}
    </Modal>
  );
};

export default PureModal;
