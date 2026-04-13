// 自定义Hook
import { useEffect, useState } from 'react';
import { useSearchParams } from 'umi';

export default function useCookie() {
  const [searchParams] = useSearchParams();

  const [cookie, setCookie] = useState<string>('');

  // 监听主题切换
  useEffect(() => {
    if (searchParams.get('SESSIONID') && searchParams.get('SESSION')) {
      setCookie(`SESSION-X-LX-N-ID=${searchParams.get('SESSIONID')}; SESSION=${searchParams.get('SESSION')}`);
    }
  }, [searchParams.get('SESSIONID'), searchParams.get('SESSION')]);

  return [cookie, setCookie];
}
