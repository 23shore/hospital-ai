import dayjs from 'dayjs';
import './index.less';

import {
  Button,
  Checkbox,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Radio,
  Select,
} from 'antd';
import React, { useState } from 'react';
import { debounce } from '@/utils/common';

export default function QuickForm(props: {
  // 表单项
  formItemList: any[];
  // 是否最后一项
  isLast: boolean;
  // 表单提交回调
  onSubmit: (data: any) => void;
}) {
  // const { formItemList } = props;
  // const { onSubmit } = props;
  const { formItemList, isLast, onSubmit } = props;

  const [disabled, setDisabled] = useState<boolean>(false);

  // const formItemList = [
  //   {
  //     name: 'symptomDescription',
  //     type: 'textarea',
  //     label: '症状描述',
  //     required: true,
  //   },
  //   {
  //     name: 'onsetDate',
  //     type: 'date',
  //     label: '发病日期',
  //     required: true,
  //   },
  //   {
  //     name: 'bodyTemperature',
  //     type: 'number',
  //     label: '体温（℃）',
  //   },
  //   {
  //     name: 'hasCough',
  //     type: 'radio',
  //     label: '是否有咳嗽',
  //     options: [
  //       {
  //         label: '是',
  //         value: '是',
  //       },
  //       {
  //         label: '否',
  //         value: '否',
  //       },
  //     ],
  //   },
  //   {
  //     name: 'hasRunnyNose',
  //     type: 'radio',
  //     label: '是否流鼻涕',
  //     options: [
  //       {
  //         label: '是',
  //         value: '是',
  //       },
  //       {
  //         label: '否',
  //         value: '否',
  //       },
  //     ],
  //   },
  //   {
  //     name: 'otherSymptoms',
  //     type: 'textarea',
  //     label: '其他症状',
  //   },
  //   {
  //     name: 'medicationHistory',
  //     type: 'textarea',
  //     label: '用药史',
  //   },
  // ];

  const formItemFormat = () => {
    const isOnlyOne = formItemList.length === 1;

    return formItemList.map((item: any) => {
      // 输入框
      if (['text', 'textarea'].includes(item.type)) {
        return (
          <Form.Item
            key={item.label}
            label={!isOnlyOne && item.label}
            // name={item.name}
            name={item.label}
            rules={[
              {
                required: item.required,
              },
            ]}
            required={!isOnlyOne && item.required}
          >
            <Input.TextArea
              placeholder="请输入"
              autoSize={{ minRows: 1, maxRows: 10 }}
              disabled={!isLast || disabled}
            />
          </Form.Item>
        );
      }

      // 数字输入框
      if (item.type === 'number') {
        return (
          <Form.Item
            key={item.label}
            label={!isOnlyOne && item.label}
            // name={item.name}
            name={item.label}
            rules={[
              {
                required: item.required,
              },
            ]}
            required={!isOnlyOne && item.required}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入数字"
              min={-8}
              max={1e8}
              disabled={!isLast || disabled}
            />
          </Form.Item>
        );
      }

      // 下拉框
      if (item.type === 'select') {
        return (
          <Form.Item
            key={item.label}
            label={!isOnlyOne && item.label}
            // name={item.name}
            name={item.label}
            rules={[
              {
                required: item.required,
              },
            ]}
            required={!isOnlyOne && item.required}
          >
            <Select options={item.options} disabled={!isLast || disabled} />
          </Form.Item>
        );
      }

      // 单选框
      if (item.type === 'radio') {
        return (
          <Form.Item
            key={item.label}
            label={!isOnlyOne && item.label}
            // name={item.name}
            name={item.label}
            rules={[
              {
                required: item.required,
              },
            ]}
            required={!isOnlyOne && item.required}
          >
            <Radio.Group
              options={item.options}
              disabled={!isLast || disabled}
            />
          </Form.Item>
        );
      }

      // 多选框
      if (item.type === 'checkbox') {
        return (
          <Form.Item
            key={item.label}
            label={!isOnlyOne && item.label}
            // name={item.name}
            name={item.label}
            rules={[
              {
                required: item.required,
              },
            ]}
            required={!isOnlyOne && item.required}
          >
            <Checkbox.Group
              options={item.options}
              disabled={!isLast || disabled}
            />
          </Form.Item>
        );
      }

      // 日期
      if (item.type === 'date') {
        return (
          <Form.Item
            key={item.label}
            label={!isOnlyOne && item.label}
            // name={item.name}
            name={item.label}
            rules={[
              {
                required: item.required,
              },
            ]}
            required={!isOnlyOne && item.required}
            getValueProps={(value) => ({ value: value && dayjs(value) })}
            normalize={(value) =>
              value && `${dayjs(value).format('YYYY-MM-DD')}`
            }
          >
            <DatePicker disabled={!isLast || disabled} />
          </Form.Item>
        );
      }

      return '';
    });
  };

  const onFinish = debounce((values: any) => {
    // values转数组
    const arr = Object.keys(values).map((key) => {
      return {
        key,
        value: values[key],
      };
    });

    const arrStr = arr.reduce((acc: string, cur: any) => {
      if (cur.value) {
        return `${acc}${cur.key}：${cur.label || cur.value}，`;
      }
      return acc;
    }, '');

    // 去除最后一个逗号
    const arrStrNoComma = `${arrStr.slice(0, -1)}。`;

    onSubmit(arrStrNoComma);
    setDisabled(true);
  }, 200);

  return (
    <div className="quick-form" style={{ width: '600px' }}>
      {/* <div className="form-title">请补充一下信息：</div> */}
      <Form
        name="basic"
        onFinish={onFinish}
        autoComplete="off"
        layout="vertical"
      >
        {formItemFormat()}

        {!disabled && isLast && (
          <Form.Item label={null}>
            <Button type="primary" htmlType="submit">
              提交
            </Button>
          </Form.Item>
        )}
      </Form>
    </div>
  );
}
