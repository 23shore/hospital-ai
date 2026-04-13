import React, { ReactNode } from 'react';
import { ModalForm, ModalFormProps } from '@ant-design/pro-components';
import './index.less';

const PureFormModal = ({
  children,
  open = true,
  isDetail = false,
  onOpenChange,
  ...restProps
}: {
  children?: ReactNode;
  open?: boolean;
  isDetail?: boolean;
  onOpenChange: () => void;
} & ModalFormProps) => {
  return (
    <ModalForm
      open={open}
      layout="horizontal"
      labelCol={{ span: 6 }}
      wrapperCol={{ span: 18 }}
      onOpenChange={(open: boolean) => {
        if (!open && onOpenChange) {
          onOpenChange();
        }
      }}
      modalProps={{
        maskClosable: false,
        className: `pureFormModal ${isDetail ? 'detailModal' : ''} ${restProps.className}`,
        ...(restProps?.modalProps || {}),
      }}
      {...restProps}
    >
      {children}
    </ModalForm>
  );
};

export default PureFormModal;
