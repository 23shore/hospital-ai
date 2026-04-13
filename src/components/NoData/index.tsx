import { Empty } from 'antd';
import React from 'react';

export default function NoData(props: {
  text?: string;
  onlyText?: boolean;
  textAlign?: 'left' | 'center' | 'right';
}) {
  const { text = '暂无数据', onlyText, textAlign = 'center' } = props;
  return (
    <>
      {onlyText ? (
        <div style={{ color: '#999', textAlign }}>{text}</div>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={text} />
      )}
    </>
  );
}
