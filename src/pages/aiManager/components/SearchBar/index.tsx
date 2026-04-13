/**
 * 列表页搜索栏通用组件
 */
import { ProForm, ProFormInstance } from '@ant-design/pro-components';
import { Button, Col, Row } from 'antd';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useModel } from '@/hooks';
import './index.less';

function SearchBar(props: {
  className?: string;
  queryItems: Array<any>; // 检索条件 From.Item
  needFS?: boolean;
  btnLoading?: boolean;
  onFinish?: (p: any) => void | Promise<void>; // 查询回调
  onResetCallback?: () => void; // 重置回调
  optionBtns?: Array<any>; // 操作按钮 Button
  initialValues?: any; // 搜索初始值
  getFormRef?: (formRef: any) => void; // 获取formRef
}) {
  // formRef
  const formRef = useRef<ProFormInstance>();

  // 初始化 检索条件/操作按钮 数据
  const {
    className,
    queryItems = [],
    optionBtns = [],
    onFinish,
    onResetCallback,
    initialValues = {},
    btnLoading,
    needFS = false,
    getFormRef,
    ...resetProps
  } = props;
  // 操作按钮个数
  const { length: opLength } = optionBtns;
  const [model] = useModel();

  // 重置/查询按钮左边留白列数
  const [offSetLeft, setOffSetLeft] = useState<number>(0);

  // 搜索表单默认栅格比例
  const formLayout = {
    labelCol: { span: 'auto' },
    wrapperCol: { span: 'auto' },
  };

  useEffect(() => {
    // 渲染完毕默认调用onFinish
    if (needFS) {
      onSearch();
    }
    // 是否需要获取formRef，到外面表单联动
    if (getFormRef) {
      getFormRef(formRef);
    }
  }, []);

  useEffect(() => {
    // 查询条件个数
    const { length: quLength } = queryItems.filter(n => n);
    if (opLength === 0) {
      setOffSetLeft(2 - (quLength % 3));
    }
  }, [optionBtns, queryItems]);

  // 查询
  const onSearch = () => {
    formRef?.current?.validateFieldsReturnFormatValue?.()?.then((values: any) => {
      if (onFinish) {
        const valuesAll = formRef?.current?.getFieldsValue?.();
        onFinish({ ...valuesAll, ...values });
      }
    });
  };

  // 重置
  const onReset = () => {
    if (onResetCallback) {
      onResetCallback();
    }
  };

  return (
    <div className={className}>
      {queryItems.filter(n => n).length > 0 && (
        <div className={`searchBarCom ${model}`}>
          <ProForm
            submitter={false}
            formRef={formRef}
            layout="horizontal"
            initialValues={initialValues}
            {...formLayout}
            {...resetProps}
          >
            <Row gutter={24}>
              {/* 这边写死一行三列 */}
              {queryItems
                .filter(n => n)
                .map((v, i) => {
                  return v.span ? (
                    <Col span={v.span} key={`search_${i}`}>
                      {v.node}
                    </Col>
                  ) : (
                    <Col span={8} key={`search_${i}`}>
                      {v}
                    </Col>
                  );
                })}
              {opLength === 0 && (
                <Col span={8} offset={8 * offSetLeft}>
                  <div className="searchBarCom-own">
                    <Button htmlType="reset" onClick={onReset}>
                      重置
                    </Button>
                    <Button loading={btnLoading} type="primary" htmlType="submit" onClick={onSearch}>
                      查询
                    </Button>
                  </div>
                </Col>
              )}
            </Row>
            <Row className="searchBarCom-option">
              {optionBtns.length > 0 && (
                <Fragment>
                  <div>
                    {optionBtns.map((v, i) => (
                      <Fragment key={`optionBtn_${i}`}>{v}</Fragment>
                    ))}
                  </div>
                  <div>
                    <Button htmlType="reset" onClick={onReset}>
                      重置
                    </Button>
                    <Button type="primary" htmlType="submit" onClick={onSearch}>
                      查询
                    </Button>
                  </div>
                </Fragment>
              )}
            </Row>
          </ProForm>
        </div>
      )}
    </div>
  );
}

export default SearchBar;
