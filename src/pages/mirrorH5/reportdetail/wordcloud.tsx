import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import 'echarts-wordcloud';
import './wordcloud.less';

interface WordcloudProps {
  mainList?: string[];
  secondList?: string[];
}

const Wordcloud: React.FC<WordcloudProps> = ({ mainList = [], secondList = [] }) => {
  // 处理词云图数据
  const processedWordCloudData = useMemo(() => {
    const result: Array<{ name: string; value: number; textStyle?: { color: string; fontSize?: number } }> = [];

    // 处理主标签（constitutionIdentificationList）- 主标签字体更大
    const mainTags = mainList || [];
    mainTags.forEach(tag => {
      if (tag && typeof tag === 'string') {
        result.push({
          name: tag,
          value: 40, // 主标签权重更高，字体更大
          textStyle: {
            color: '#D35905', // 主标签颜色（青色，不透明）
            fontSize: 16,
          },
        });
      }
    });

    // 处理兼标签（secondConstitutionIdentificationList）- 兼标签字体较小，透明度降低20%
    const secondTags = secondList || [];
    secondTags.forEach(tag => {
      if (tag && typeof tag === 'string') {
        result.push({
          name: tag,
          value: 40, // 兼标签权重稍低，字体稍微小一点（从100降到95，字体大小差距更小）
          textStyle: {
            color: 'rgba(211, 89, 5, 0.6)', // 兼标签颜色与主标签一致，但透明度降低20%（0.8 = 80%不透明）
            fontSize: 15,
          },
        });
      }
    });

    return result;
  }, [mainList, secondList]);

  // 词云图配置 - 限制在3行内显示
  const wordCloudOption = useMemo(
    () => ({
      series: [
        {
          type: 'wordCloud',
          shape: 'rect', // 使用矩形形状
          keepAspect: false,
          left: 'center',
          top: 'center',
          width: '100%',
          height: '100px', // 固定高度，确保只有3行（根据字体大小调整）
          right: null,
          bottom: null,
          sizeRange: [14, 50], // 字体大小范围，控制在3行内
          rotationRange: [0, 0], // 旋转角度范围，设置为 [0, 0] 表示不旋转
          gridSize: 14, // 网格大小，控制词之间的间距
          drawOutOfBound: false, // 是否允许词超出画布
          textStyle: {
            fontFamily: 'sans-serif',
            fontWeight: 'bold',
            // 使用函数返回颜色，根据数据项中的 textStyle.color
            color: (params: any) => {
              // params.data 是数据项，如果数据项中有 textStyle.color，使用它
              if (params && params.data && params.data.textStyle && params.data.textStyle.color) {
                return params.data.textStyle.color;
              }
              return '#3dffec'; // 默认颜色
            },
          },
          emphasis: {
            focus: 'self',
            textStyle: {
              shadowBlur: 0,
              shadowColor: '#333',
            },
          },
          data: processedWordCloudData,
        },
      ],
    }),
    [processedWordCloudData]
  );
  return (
    <div className="result-new-wrap">
      <div className="wordcloud-container">
        <ReactECharts option={wordCloudOption} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
};
export default Wordcloud;
