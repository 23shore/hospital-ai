// 自定义Hook
import { useEffect, useState } from 'react';
import { useSearchParams } from 'umi';

export default function useModel() {
  const [searchParams] = useSearchParams();

  const [model, setModel] = useState<string>('');

  // 监听主题切换
  useEffect(() => {
    const paramsModel = searchParams.get('model') || 'lingShan';
    setModel(paramsModel);
  }, [searchParams.get('model')]);

  return [model, setModel];
}
