// 智能导诊
import { useState } from 'react';
import { useModel } from '@/hooks';
import { querySymptomByKeyWord } from '@/services/AIChat/guide';
import { SearchOutlined } from '@ant-design/icons';

import './index.less';

export default function Index(props: {
  sex: '1' | '2';
  personId: string;
  onSearch: (value: string) => void;
}) {
  const { sex, personId, onSearch } = props;

  const [model] = useModel();

  // 搜索的数据
  const [list, setList] = useState<any>([]);

  // 历史记录
  const [historyList, setHistoryList] = useState<any>([]);

  const fun = () => setList([]);

  const onSearchEvt = async (value: string) => {
    const params = {
      symptomName: value,
      genders: [sex],
    };
    const { resultCode, resultObject }: any = await querySymptomByKeyWord(params);
    if (resultCode === '0') {
      setList(resultObject || []);
      // 点击window的时候，关闭search-list，list赋值[]
      window.addEventListener('click', fun, { once: true });
      // 将缓存数据拿出来展示在历史记录里
      const keyName = `search-input-list-${personId}`;
      const _cacheList = localStorage.getItem(keyName);
      if (_cacheList) {
        const cacheListData = JSON.parse(_cacheList);
        setHistoryList(cacheListData.reverse() || []);
      }
    }
  };

  const onClickItem = (item: any) => {
    window.removeEventListener('click', fun);
    // 存入缓存
    const keyName = `search-input-list-${personId}`;
    const _cacheList = localStorage.getItem(keyName);
    const cacheListData = JSON.parse(_cacheList || '[]');
    // 根据symptomId去重
    const newList = cacheListData.filter((v: any) => v.symptomId !== item.symptomId);
    newList.push(item);
    localStorage.setItem(keyName, JSON.stringify(newList));
    onSearch(item);
  };

  return (
    <div className={`gcr-symptoms-search ${model}`}>
      <SearchOutlined />
      <input
        placeholder="搜索..."
        // 按enter键
        onKeyDown={(e: any) => {
          if (e.key === 'Enter') {
            onSearchEvt(e.target.value);
          }
        }}
      />
      {
        list.length > 0 && (
          <div className="list">
            <div className="search-list">
              {list.map((item: any) => (
                <div className="search-list-item" key={item.id} onClick={() => onClickItem(item)}>{item.symptomName}</div>
              ))}
            </div>
            {historyList?.length > 0 && <div className="list-title">历史记录</div>}
            <div className="search-list">
              {
                historyList.map((item: any) => (
                  <div className="search-list-item" key={item.id} onClick={() => onClickItem(item)}>{item.symptomName}</div>
                ))
              }
            </div>
          </div>
        )
      }
    </div>
  );
}
