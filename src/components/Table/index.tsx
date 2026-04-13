import { Alert, Space, Table } from 'antd';
import { TableRowSelection } from 'antd/es/table/interface';
import { PaginationConfig } from 'antd/lib/pagination/Pagination';
import { TableProps } from 'antd/lib/table/InternalTable';
import React, { Fragment } from 'react';
import { useModel } from '@/hooks';

import './index.less';

const TableOwn = (
  props: TableProps<any> & {
    className?: string;
    tableTitle?: string | React.ReactNode;
    tableTitleClassName?: string;
    btnItems?: any[];
    batchButtons?: any[];
    batchCheckboxes?: any[];
    alertInfo?: React.ReactNode;
    alertType?: 'success' | 'info' | 'warning' | 'error';
    rowSelection?: TableRowSelection<any>;
  }
) => {
  const {
    pagination: po,
    className,
    btnItems,
    batchButtons = [],
    batchCheckboxes = [],
    tableTitle,
    alertInfo,
    alertType,
  } = props;
  let pagination: any = {};
  if (po) {
    pagination = po as PaginationConfig;
    pagination.showSizeChanger = pagination.showSizeChanger || true;
    pagination.showQuickJumper = pagination.showQuickJumper || true;
    pagination.pageSizeOptions = pagination.pageSizeOptions || ['10', '50', '100'];
    pagination.showTotal = (total: any) => `当前共 ${total} 条数据`;
  } else {
    pagination = false;
  }

  const [model] = useModel();

  return (
    <div className={`table_own ${className} ${model}`}>
      {((btnItems && btnItems.length > 0) || tableTitle) && (
        <div className="table_header">
          <div className="table_title">{tableTitle}</div>
          <div className="table_action">
            <Space size={12}>
              {Array.isArray(btnItems) &&
                btnItems.map((item, index) => {
                  return <Fragment key={`table_btn_${index}`}>{item}</Fragment>;
                })}
            </Space>
          </div>
        </div>
      )}

      {alertInfo && <Alert style={{ marginTop: '16px' }} showIcon type={alertType || 'info'} message={alertInfo} />}

      {(batchButtons.length > 0 || batchCheckboxes.length > 0) && (
        <div className="table_header" style={{ marginTop: '16px' }}>
          <div className="table_batch_action">
            <Space size={12}>
              {batchButtons.map((item, index) => {
                return <Fragment key={`table_batch_btn_${index}`}>{item}</Fragment>;
              })}
            </Space>
          </div>
          <div className="table_batch_action">
            <Space size={12}>
              {batchCheckboxes.map((item, index) => {
                return <Fragment key={`table_batch_checkbox_${index}`}>{item}</Fragment>;
              })}
            </Space>
          </div>
        </div>
      )}

      <Table style={{ marginTop: '16px' }} {...props} pagination={pagination} size="middle" />
    </div>
  );
};

export default TableOwn;
