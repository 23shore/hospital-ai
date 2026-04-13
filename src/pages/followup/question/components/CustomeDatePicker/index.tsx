/* eslint-disable react/react-in-jsx-scope */
import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import './index.less';
import vConsoleManager from '@/utils/vconsole';
const CustomeDatePicker = ({
  title,
  styleObj,
  value,
  onChange,
  readOnly,
  showTime = false,
}: {
  title: string;
  styleObj?: any;
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  showTime?: boolean;
}) => {
  const handleChange = (
    date: dayjs.Dayjs | null,
    dateString: string | string[]
  ) => {
    onChange?.(Array.isArray(dateString) ? dateString[0] : dateString);
  };

  useEffect(() => {
    console.log(value);
  }, []);

  return (
    <div className="answer-question-item" style={styleObj}>
      <div className="answer-question-item-title">
        <div className="answer-question-item-title-main">{title}</div>
      </div>
      <div className="answer-question-item-content">
        <DatePicker
          value={value ? dayjs(value) : null}
          onChange={handleChange}
          inputReadOnly
          disabled={readOnly}
          showTime={showTime}
          format={showTime ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD'}
          placeholder={showTime ? '请选择日期和时间' : '请选择日期'}
          getPopupContainer={() =>
            document.getElementsByClassName(
              'follow-up-layout'
            )[0] as HTMLElement
          }
          onClick={() => {
            console.log('📅 DatePicker 被点击');
            // 预防性调用禁用软键盘
            vConsoleManager.disableSoftKeyboard();
          }}
          onFocus={e => {
            // 阻止输入框获得焦点
            e.target.blur();
            console.log('DatePicker input focus 事件被阻止');
          }}
          onOpenChange={open => {
            console.log('📅 DatePicker 状态变化:', open ? '打开' : '关闭');

            if (open) {
              // 使用VConsole管理器调用Android方法
              vConsoleManager.disableSoftKeyboard();

              // 确保所有input失去焦点
              //   const activeElement = document.activeElement as HTMLElement;
              //   if (activeElement && activeElement.tagName === 'INPUT') {
              //     activeElement.blur();
              //     console.log('✅ 强制input失去焦点');
              //   }
            }
          }}
        />
      </div>
    </div>
  );
};

export default CustomeDatePicker;
