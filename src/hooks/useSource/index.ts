// 自定义Hook
import { useEffect, useState } from 'react';
import { useSearchParams } from 'umi';

// 广西精准 ezgen-ai

export default function useModel() {
  const [searchParams] = useSearchParams();

  const [source, setSource] = useState<string>('');

  // 监听来源于哪里
  useEffect(() => {
    const paramsSource = searchParams.get('source') || '';
    setSource(paramsSource);
  }, [searchParams.get('source')]);

  return [source, setSource];
}
