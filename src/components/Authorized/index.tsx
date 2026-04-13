import { getAuthority } from '@/utils/authority';
import React from 'react';

// 权限组件
export default function Authorized(props: {
  // 指定的权限
  auth: string;
  // 子元素
  children: React.ReactNode;
}) {
  const { auth, children } = props;
  const { buttons } = getAuthority(); // 获取用户的权限列表

  // 检查用户是否有指定的权限
  const hasPermission =
    buttons && buttons.some((item: any) => item.url === auth);

  // 根据权限返回不同的内容
  return hasPermission ? <>{children}</> : null;
}
