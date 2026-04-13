import React, { useEffect, useState } from 'react';
import { getSampleDataByLLMType } from '@/services/AIChat';
import SampleDataCard from '../SampleDataCard';
import './index.less';

interface Props {
  llmType: string;
  txtName: string;
  onCardClick: (value: string) => void;
}

const SampleDataCardList = (props: Props) => {
  const { llmType, onCardClick, txtName } = props;
  // 样例数据
  const [sampleData, setSampleData] = useState<any>([]);

  // 获取样例数据
  const getSampleData = async () => {
    const res = await getSampleDataByLLMType({
      llmType,
    });
    const { resultCode: code, resultObject: data } = res || {};
    if (code === '0') {
      setSampleData(data || []);
    }
  };

  // 下载样例数据
  const onClickDownload = async (pdfUrl: string, no: number) => {
    if (!pdfUrl) {
      return;
    }
    try {
      const response = await fetch(pdfUrl, { mode: 'cors' });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${txtName}样例${no + 1}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('下载失败:', error);
      window.open(pdfUrl, '_blank');
    }
  };

  useEffect(() => {
    getSampleData();
  }, []);

  return (
    <div className="sample-data-card-list">
      {sampleData?.map((item: any, no: number) => {
        if (!item.content) {
          return null;
        }
        let title: string = '';
        let content: string = '';
        const symbol = '$$';
        const index = item.content.indexOf(symbol);
        if (index === -1) {
          title = '暂无';
          content = item.content.slice(0, symbol.length);
        } else {
          title = item.content.slice(0, index); // 切割到符号之前
          content = item.content.slice(index + symbol.length); // 从符号之后开始
        }
        return (
          <div className="sample-data-card-list-item" key={item.id}>
            <SampleDataCard
              title={`样例：${title}`}
              content={content}
              onCardClick={() => onCardClick(`${title}。${content}`)}
              onDownloadClick={() => onClickDownload(item?.pdfUrl, no)}
            />
          </div>
        );
      })}
    </div>
  );
};

export default SampleDataCardList;
