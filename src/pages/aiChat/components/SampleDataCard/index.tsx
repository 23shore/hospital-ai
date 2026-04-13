import React from 'react';
import { getThemeImg } from '@/pages/aiChat/theme';
import { useModel } from '@/hooks';
import './index.less';

interface Props {
  title: string;
  content: string;
  onCardClick: () => void;
  onDownloadClick: () => void;
}

const SampleDataCard = (props: Props) => {
  const { title, content, onCardClick, onDownloadClick } = props;
  const [model] = useModel();

  const themeImg = getThemeImg();

  const onClickDownload = (e: React.MouseEvent) => {
    console.log('onClickDownload');

    e.stopPropagation();
    onDownloadClick && onDownloadClick();
  };

  return (
    <div className={`sample-data-card ${model}`} onClick={onCardClick}>
      <div className="sample-data-card-header">
        <div className="sample-data-card-title">
          <img src={themeImg.iconSample} alt="" />
          <span>{title}</span>
        </div>
        <div className="sample-data-card-download" onClick={onClickDownload}>
          <img src={themeImg.iconDownload} alt="" />
        </div>
      </div>
      <div className="ellipsisTwo sample-data-card-content">{content}</div>
    </div>
  );
};

export default SampleDataCard;
