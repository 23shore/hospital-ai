// 体质自测分析结果
import { getThemeImg } from '@/pages/aiChat/theme';
import React, { useEffect, useState } from 'react';
import { useModel } from '@/hooks';
// import ReactECharts from 'echarts-for-react';
import { useSearchParams } from 'umi';
import './index.less';

export default function Result({
  checkDetail = {},
  onRegimen,
  hiddenButton,
}: {
  checkDetail: any;
  onRegimen?: () => void;
  hiddenButton: boolean;
}) {
  const defaultHeadImg =
    'https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com/images/hospital-app/minipro/common/defaultAvatar_c.png';

  const [model] = useModel();

  const themeImg = getThemeImg();
  const [searchParams] = useSearchParams();

  // const chartRef = useRef<any>(null);
  const [option, setOption] = useState<any>({});

  // 苔诊数据
  const [tongueData, setTongueData] = useState<any>({});
  // 面诊数据
  const [facialData, setFacialData] = useState<any>({});
  // 声音数据
  const [soundData, setSoundData] = useState<any>({});

  // 获取当前主题
  const currentModel = searchParams.get('model') || 'lingShan';

  useEffect(() => {
    if (checkDetail?.tongueResult) {
      const tongueObj = JSON.parse(checkDetail?.tongueResult);
      setTongueData({
        url: checkDetail?.tongueUrl,
        downUrl: checkDetail?.tongueDownUrl,
        result: tongueObj?.tongue,
        desc: tongueObj?.constitution,
      });
    }

    // 面诊数据处理
    if (checkDetail?.facialResult) {
      const facialObj = JSON.parse(checkDetail?.facialResult);
      setFacialData({
        url: checkDetail?.facialUrl,
        result: facialObj?.face,
        desc: facialObj?.constitution,
      });
    }

    // 声音数据处理
    let _soundData: any = {
      url: checkDetail?.auscultationUrl,
    };

    if (checkDetail?.auscultationResult) {
      const soundObj = JSON.parse(checkDetail?.auscultationResult);
      _soundData = {
        ..._soundData,
        result: soundObj?.sound,
        desc: soundObj?.constitution,
      };
    }
    setSoundData(_soundData);
  }, [checkDetail]);

  // 根据主题设置数据系列颜色
  const getSeriesColor = () => {
    if (currentModel === 'lingShan') {
      return {
        lineColor: '#006FF9',
        areaColor: 'rgba(0,111,249,0.2)',
      };
    }
    return {
      lineColor: '#54B58E',
      areaColor: 'rgba(84,181,142,0.2)',
    };
  };

  useEffect(() => {
    const seriesColor = getSeriesColor();

    const indicator =
      checkDetail?.constitutionCheckScoreList?.map((item: any) => ({
        name: item?.typeName,
      })) || [];
    const data = checkDetail?.constitutionCheckScoreList?.map((item: any) => item?.score) || [];

    if (indicator.length > 0) {
      setOption({
        radar: {
          indicator,
          center: ['50%', '50%'],
          radius: '70%',
          axisName: {
            color: '#1C1C1E',
            fontSize: 12,
          },
          nameGap: 8,
          // 添加分割线配置
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed', // 虚线
              color: currentModel === 'lingShan' ? '#dae4fd' : '#c8e6d9',
              width: 1, // 最外边的线粗一些，其他线保持细
            },
          },
          // 移除分割区域颜色
          splitArea: {
            show: false,
          },
          // 设置坐标轴线样式
          axisLine: {
            show: true,
            lineStyle: {
              color: currentModel === 'lingShan' ? '#dae4fd' : '#c8e6d9',
              width: 1,
            },
          },
          // 设置刻度数量
          splitNumber: 5,
        },
        series: [
          {
            type: 'radar',
            data: [
              {
                value: data,
                name: '体质分析',
                lineStyle: {
                  color: seriesColor.lineColor,
                  width: 2,
                },
                areaStyle: {
                  color: seriesColor.areaColor,
                },
                symbol: 'none',
              },
            ],
          },
          // 添加一个额外的系列来绘制最外边的粗线
          {
            type: 'radar',
            data: [
              {
                value: [100, 100, 100, 100, 100, 100, 100, 100, 100], // 最大值，形成最外边的边界
                name: '边界线',
                lineStyle: {
                  color: currentModel === 'lingShan' ? '#66A3FC' : '#8CCAAB', // 比数据线颜色更淡一点
                  width: 2,
                  type: 'solid', // 实线
                },
                areaStyle: {
                  color: 'transparent', // 透明填充
                },
                symbol: 'none',
              },
            ],
          },
        ],
      });
    }
  }, [currentModel, checkDetail]);

  useEffect(() => {
    // setTimeout(() => {
    //   const chartInstance = chartRef.current.getEchartsInstance();
    //   if (chartInstance) {
    //     chartInstance.resize();
    //   }
    // }, 100);
  }, [option]);

  return (
    <div className={`self-test-result ${model}`}>
      <div className="result-title">
        <span>体质自测分析结果</span>
      </div>
      <div className="box-flex">
        <div className="m-result">
          <div className="t-img-wrap">
            <img className="t-img" src={checkDetail?.headImg ? checkDetail?.headImg : defaultHeadImg} alt="用户头像" />
            <div className="t-text">我的体质：</div>
          </div>
          <div className="m-text">{checkDetail?.typeName}</div>
        </div>

        {/* <div className="m-chart">
          <ReactECharts ref={chartRef} option={option} style={{ width: '100%', height: '100%' }} />
        </div> */}
      </div>

      <div className="block-item">
        <div className="block-item-title">舌诊数据</div>
        <div className="flex">
          <div className="img" style={{ backgroundImage: `url(${tongueData?.url})` }} />
          <div className="img" style={{ backgroundImage: `url(${tongueData?.downUrl})` }} />
        </div>
        <div className="block-item-text">{tongueData?.result}</div>
        <div className="block-item-content">{tongueData?.desc}</div>
      </div>
      <div className="block-item">
        <div className="block-item-title">面诊数据</div>
        <div className="flex">
          <div className="img" style={{ backgroundImage: `url(${facialData?.url})` }} />
        </div>
        <div className="block-item-text">{facialData?.result}</div>
        <div className="block-item-content">{facialData?.desc}</div>
      </div>
      <div className="block-item">
        <div className="block-item-title">声音数据</div>
        {soundData?.url && (
          <div className="block-item-audio">
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <audio src={soundData?.url} controls preload="auto" />
          </div>
        )}
        <div className="block-item-text">{soundData?.result}</div>
        <div className="block-item-content">{soundData?.desc}</div>
      </div>
      {!hiddenButton && (
        <div className="bottom-fix-btn" onClick={onRegimen}>
          <img className="img" src={themeImg.iconAdjustment} alt="体质调理" />
          <span>体质调理</span>
        </div>
      )}
    </div>
  );
}
