import React, { ReactElement } from 'react';
import './index.less';

export default function Title(props: { title: string; children: ReactElement }) {
  const { title, children } = props;
  return (
    <div className="page-shell-wrap">
      <div className="common-title">{title}</div>
      {children}
    </div>
  );
}
