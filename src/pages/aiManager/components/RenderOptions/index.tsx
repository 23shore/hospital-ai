// 操作按钮封装（默认展示n个，超过n个下拉, n默认是4）
import React, { ReactElement, useEffect } from 'react';
import { Button, Dropdown } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import './index.less';

function Index(props: {
  showCount?: number; // 显示几个在外面
  options: ReactElement[];
}) {
  const { showCount = 3, options } = props;

  useEffect(() => {
    console.log(options);
  }, [options]);

  const toRenderDrop = () => {
    if (options.length > showCount + 1) {
      return (
        <Dropdown
          trigger={['click']}
          overlay={
            <div className="super-btns-dropdown-com">
              {options.slice(showCount).map((item: ReactElement) => (
                <div key={item?.props?.key}>{item}</div>
              ))}
            </div>
          }
        >
          <Button
            type="link"
            style={{ paddingRight: '0' }}
          >
            更多 <DownOutlined />
          </Button>
        </Dropdown>
      );
    }
    if (options.length > showCount) {
      return options.slice(showCount, showCount + 1).map((item: ReactElement) => item);
    }
    return null;
  };

  return (
    <div className="render-button-wrap">
      {options.slice(0, showCount).map((item: ReactElement) => item)}
      {toRenderDrop()}
    </div>
  );
}

export default Index;
