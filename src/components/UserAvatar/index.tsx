// 资源
import defaultAvatar from '@/assets/image/AIChat/defaultAvatar.png';
import { Avatar } from 'antd';
import React from 'react';

export default function UserAvatar(props: {
  size?: number;
  src?: string;
  className?: string;
}) {
  const { size = 48, src, className } = props;
  return (
    <Avatar className={className} size={size} src={src || defaultAvatar} />
  );
}
