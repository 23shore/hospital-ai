// 智能导诊 - 选择器
import { Spin } from 'antd';
import { useModel } from '@/hooks';
import { CloseCircleFilled } from '@ant-design/icons';

import './index.less';

type TagItem = { label: string, value: string };

export default function Index(props: {
  disabled?: boolean; // 是否禁用
  canClear?: boolean; // 是否可以删除，如果可以删除，那么不可选中
  isMultiple?: boolean; // 是否多选，默认多选
  loading?: boolean; // 是否加载中
  options: TagItem[];
  value: TagItem[];
  onValueChange?: (values: TagItem[]) => void; // canClear为false时必传，否则非必传
  onOptionsChange?: (options: TagItem[]) => void; // canClear为true时必传，否则非必传
}) {
  const { disabled = false, canClear = false, isMultiple = true, loading = false, options, value, onValueChange, onOptionsChange } = props;
  const [model] = useModel();

  const onChooseItem = (item: TagItem) => {
    if (!disabled && !canClear) {
      if (isMultiple) {
        if (value?.some((v: { value: string }) => v.value === item.value)) {
          const newValue: TagItem[] = value.filter((v: { value: string }) => v.value !== item.value);
          onValueChange?.(newValue);
        } else {
          const newValue: TagItem[] = [...value, item];
          onValueChange?.(newValue);
        }
      } else {
        onValueChange?.([item]);
      }
    }
  }

  const onDeleteItem = (item: TagItem) => {
    if (!disabled) {
      const newOptions: TagItem[] = options.filter((v: { value: string }) => v.value !== item.value);
      onOptionsChange?.(newOptions);
    }
  }

  return (
    <Spin spinning={loading}>
      <div className={`tag-group-wrap ${model}`}>
        {
          options?.map((item: TagItem) => {
            return (
              <div key={item.value} className={`tag-group-item ${!canClear && value?.some((v: { value: string }) => v.value === item.value) ? 'selected' : ''}`} onClick={() => onChooseItem(item)}>
                <div className="label">{item.label}</div>
                {
                  !disabled && canClear && <CloseCircleFilled onClick={() => onDeleteItem?.(item)} />
                }
              </div>
            )
          })
        }
      </div>
    </Spin>
  );
}
