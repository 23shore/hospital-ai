// 状态标签
import React, { Tag } from 'antd';

export default function PureTag(props: {
  type: 'success' | 'error' | 'warning' | 'primary' | 'disabled' | 'admin' | 'user';
  text: string;
}) {
  const { type, text } = props;
  const styles = {
    borderRadius: 2,
  };
  switch (type) {
    case 'success':
      return (
        <Tag color="#EBF6ED" style={{ ...styles, color: '#39AB4C' }}>
          <span>{text}</span>
        </Tag>
      );
    case 'warning':
      return (
        <Tag color="#D359051C" style={{ ...styles, color: '#D35905' }}>
          <span>{text}</span>
        </Tag>
      );
    case 'error':
      return (
        <Tag color="#EA46460F" style={{ ...styles, color: '#EA4646' }}>
          <span>{text}</span>
        </Tag>
      );
    case 'disabled':
      return (
        <Tag color="#76797733" style={{ ...styles, color: '#767977' }}>
          <span>{text}</span>
        </Tag>
      );
    case 'admin':
      return (
        <Tag color="#D3590514" style={{ ...styles, color: '#1C1C1E' }}>
          <span>{text}</span>
        </Tag>
      );
    case 'user':
      return (
        <Tag color="#4068D41A" style={{ color: '#1C1C1E' }}>
          <span>{text}</span>
        </Tag>
      );
    case 'primary':
    default:
      return (
        <Tag color="#4684FF1A" style={{ color: '#4684FF' }}>
          <span>{text}</span>
        </Tag>
      );
  }
}
