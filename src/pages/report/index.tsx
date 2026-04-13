/* eslint-disable */
import React, { useEffect, useRef, useState } from 'react';
import { bodyCheckDetail } from '@/services/selfTest';
import ReactECharts from 'echarts-for-react';
import './index.less';
import { Image, Empty } from 'antd';
import { useSearchParams, history } from 'umi';

export default function Report() {
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('reportId');
  const [option, setOption] = useState<any>({});

  const [tongueData, setTongueData] = useState<any>({});
  const [facialData, setFacialData] = useState<any>({});
  const [soundData, setSoundData] = useState<any>({});
  const [reportData, setReportData] = useState<any>({});

  // 脉诊：左/右手数据（Filtered_data 结构）与综合分析
  const [pulseLeftFiltered, setPulseLeftFiltered] = useState<any | null>(null);
  const [pulseRightFiltered, setPulseRightFiltered] = useState<any | null>(null);
  const [pulseAnalysis, setPulseAnalysis] = useState<any | null>(null);
  const [pulseLeftMeta, setPulseLeftMeta] = useState<any | null>(null);
  const [pulseRightMeta, setPulseRightMeta] = useState<any | null>(null);

  useEffect(() => {
    document.title = `我的报告`;
    getReportById();
  }, []);

  const getReportById = () => {
    bodyCheckDetail({ reportId }).then(res => {
      const { resultCode, resultObject, resultMsg } = res;
      if (resultCode === '0') {
        // initChart(resultObject);

        const { tongueUrl, tongueDownUrl, tongueResult, facialUrl, facialResult, auscultationUrl, auscultationResult } =
          resultObject;

        const tongueObj = JSON.parse(tongueResult);
        const facialObj = JSON.parse(facialResult);
        const auscultationObj = JSON.parse(auscultationResult);

        setReportData(resultObject);

        setTongueData({
          url: tongueUrl,
          downUrl: tongueDownUrl,
          result: tongueObj?.tongue,
          desc: tongueObj?.constitution,
        });

        setFacialData({
          url: facialUrl,
          result: facialObj?.face,
          desc: facialObj?.constitution,
        });

        setSoundData({
          url: auscultationUrl,
          result: auscultationObj?.sound,
          desc: auscultationObj?.constitution,
        });

        // ====== 解析脉诊数据（兼容不同字段与字符串JSON）======
        const parseMaybeJson = (val: any) => {
          if (!val) return null;
          if (typeof val === 'string') {
            try {
              return JSON.parse(val);
            } catch (e) {
              return null;
            }
          }
          return val;
        };

        // 可能的字段命名约定：
        // left/right 手数据对象：leftHandData / rightHandData 或 pulseLeft / pulseRight
        // 其中包含 Filtered_data 字段（或 filtered_data）
        const leftHandRaw = resultObject?.leftHandPulseDiagnosisResult;
        const rightHandRaw = resultObject?.rightHandPulseDiagnosisResult;
        const pulseAnalysisRaw = resultObject?.pulseAnalysisResult;

        const leftParsed = parseMaybeJson(leftHandRaw) || leftHandRaw || {};
        const rightParsed = parseMaybeJson(rightHandRaw) || rightHandRaw || {};
        const analysisParsed = parseMaybeJson(pulseAnalysisRaw) || pulseAnalysisRaw || null;

        // 业务中常见结构：对象上存在 Filtered_data，或 data.Filtered_data
        const pickFiltered = (obj: any) => {
          if (!obj) return null;
          if (obj.Filtered_data) return obj.Filtered_data;
          if (obj.filtered_data) return obj.filtered_data;
          if (obj.data && (obj.data.Filtered_data || obj.data.filtered_data)) {
            return obj.data.Filtered_data || obj.data.filtered_data;
          }
          return null;
        };

        const leftFiltered = pickFiltered(leftParsed);
        const rightFiltered = pickFiltered(rightParsed);

        if (leftFiltered) setPulseLeftFiltered(leftFiltered);
        if (rightFiltered) setPulseRightFiltered(rightFiltered);
        if (analysisParsed) setPulseAnalysis(analysisParsed?.data?.[0] || analysisParsed);

        // 兼容表格中使用到的 meta 字段（例如 chenfu/xushi/chishu）
        setPulseLeftMeta(leftParsed || null);
        setPulseRightMeta(rightParsed || null);
      }
    });
  };

  const initChart = (resultObject: any) => {
    const seriesColor = {
      lineColor: '#006FF9',
      areaColor: 'rgba(0,111,249,0.2)',
    };
    const indicator =
      resultObject?.constitutionCheckScoreList?.map((item: any) => ({
        name: item?.typeName,
      })) || [];
    const data = resultObject?.constitutionCheckScoreList?.map((item: any) => item?.score) || [];

    if (indicator.length > 0) {
      setOption({
        radar: {
          indicator,
          center: ['50%', '50%'],
          radius: '70%',
          axisName: {
            color: '#fff',
            fontSize: 12,
          },
          nameGap: 8,
          // 添加分割线配置
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed', // 虚线
              color: '#dae4fd',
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
              color: '#dae4fd',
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
                  color: '#66A3FC', // 比数据线颜色更淡一点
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
  };
  // ====== 构建脉诊折线图配置 ======
  const buildPulseLineOption = (title: string, categories: string[], series: any[]) => {
    return {
      tooltip: { trigger: 'axis', show: false },
      grid: { left: 8, right: 8, top: 10, bottom: 18, containLabel: true },
      xAxis: {
        type: 'category',
        data: categories,
        boundaryGap: false,
        axisLabel: { show: false },
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e8e8e8' } },
      },
      yAxis: {
        type: 'value',
        axisLabel: { show: false },
        splitLine: { show: true, lineStyle: { type: 'dashed', color: '#e8e8e8' } },
      },
      color: ['#FF6D08', '#4068D4', '#EA4646'],
      series: series.map(s => ({
        type: 'line',
        name: s.name,
        data: s.data,
        showSymbol: false,
        smooth: true,
        lineStyle: { width: 1.5 },
      })),
    };
  };

  const categories = Array.from({ length: 625 }).map((_, i) => (0.004 * i).toFixed(1));
  const parseArr = (d: any): number[] => {
    if (!d) return [];
    if (typeof d === 'string') {
      try {
        return JSON.parse(d) as number[];
      } catch {
        return [];
      }
    }
    return Array.isArray(d) ? d : [];
  };

  // 根据 Filtered_data 结构提取三组数据
  const makeSeries = (filtered: any, prefix: 'zuo' | 'you', part: 'cun' | 'guan' | 'chi') => {
    const light = parseArr(filtered?.[`${prefix}${part}qing`]).slice(0, 625);
    const mid = parseArr(filtered?.[`${prefix}${part}mid`]).slice(0, 625);
    const heavy = parseArr(filtered?.[`${prefix}${part}zhong`]).slice(0, 625);
    return [
      { name: '轻压', data: light },
      { name: '中压', data: mid },
      { name: '重压', data: heavy },
    ];
  };

  const leftCharts = pulseLeftFiltered
    ? [
        { title: '寸脉', option: buildPulseLineOption('寸脉', categories, makeSeries(pulseLeftFiltered, 'zuo', 'cun')) },
        { title: '关脉', option: buildPulseLineOption('关脉', categories, makeSeries(pulseLeftFiltered, 'zuo', 'guan')) },
        { title: '尺脉', option: buildPulseLineOption('尺脉', categories, makeSeries(pulseLeftFiltered, 'zuo', 'chi')) },
      ]
    : [];

  const rightCharts = pulseRightFiltered
    ? [
        { title: '寸脉', option: buildPulseLineOption('寸脉', categories, makeSeries(pulseRightFiltered, 'you', 'cun')) },
        { title: '关脉', option: buildPulseLineOption('关脉', categories, makeSeries(pulseRightFiltered, 'you', 'guan')) },
        { title: '尺脉', option: buildPulseLineOption('尺脉', categories, makeSeries(pulseRightFiltered, 'you', 'chi')) },
      ]
    : [];

  return (
    <div className="report-page">
      <div className="report-page-section">
        <div className="report-page-header">我的体质：{reportData?.typeName}</div>
      </div>

      <div className="report-page-section">
        <div className="report-page-header">舌诊数据</div>
        <div className="report-page-wrap">
          <div className="tongue-item-imgs">
            {tongueData?.url && (
              <div className="tongue-item">
                <Image src={tongueData?.url} alt="舌诊数据" />
              </div>
            )}
            {tongueData?.downUrl && (
              <div className="tongue-item">
                <Image src={tongueData?.downUrl} alt="舌诊数据" />
              </div>
            )}
          </div>
        </div>
        {tongueData?.result && (
          <div className="tongue-item-results">
            {tongueData?.result.split('\n')?.map((item: any) => (
              <div className="tongue-item-result">{item}</div>
            ))}
          </div>
        )}

        <div className="tongue-item-constitution">{tongueData?.desc}</div>
        {!tongueData?.result && !tongueData?.result && !tongueData?.url && (
          <div className="tongue-item-constitution">
            <Empty description="暂无数据" image="https://gw.alipayobjects.com/zos/antfincdn/ZHrcdLPrvN/empty.svg" />
          </div>
        )}
      </div>

      <div className="report-page-section">
        <div className="report-page-header">面诊数据</div>
        <div className="report-page-wrap">
          {facialData?.url && (
            <div className="tongue-item">
              <Image src={facialData?.url} alt="面诊数据" />
            </div>
          )}
        </div>

        {facialData?.result && (
          <div className="tongue-item-results">
            {facialData?.result.split('\n')?.map((item: any) => (
              <div className="tongue-item-result">{item}</div>
            ))}
          </div>
        )}

        <div className="tongue-item-constitution">{facialData?.desc}</div>

        {!facialData?.desc && !tongueData?.url && (
          <div className="tongue-item-constitution">
            <Empty description="暂无数据" image="https://gw.alipayobjects.com/zos/antfincdn/ZHrcdLPrvN/empty.svg" />
          </div>
        )}
      </div>

      <div className="report-page-section">
        <div className="report-page-header">声音数据</div>
        <div className="report-page-wrap">
          {soundData?.url && (
            <div className="audio-item">
              <audio src={soundData?.url} controls />
            </div>
          )}
        </div>

        {soundData?.result && (
          <div className="tongue-item-results">
            {soundData?.result.split('\n')?.map((item: any) => (
              <div className="tongue-item-result">{item}</div>
            ))}
          </div>
        )}

        <div className="tongue-item-constitution">{soundData?.desc}</div>

        {!soundData?.desc && !soundData?.url && (
          <div className="tongue-item-constitution">
            <Empty description="暂无数据" image="https://gw.alipayobjects.com/zos/antfincdn/ZHrcdLPrvN/empty.svg" />
          </div>
        )}
      </div>

      {/* 脉诊数据 */}
      <div className="report-page-section">
        <div className="report-page-header">脉诊数据</div>
        {leftCharts.length > 0 || rightCharts.length > 0 ? (
          <div className="pulse-detail-wrap">
            {/* 左手 */}
            {leftCharts.length > 0 && (
              <div className="pulse-detail-charts">
                <div className="pulse-detail-chart-head">左手脉象</div>
                {leftCharts.map((c, idx) => (
                  <div className="pulse-detail-chart" key={`left-${idx}`}>
                    <div className="pulse-detail-chart-title">{c.title}</div>
                    <ReactECharts option={c.option} style={{ height: 200, width: '100%' }} />
                  </div>
                ))}
              </div>
            )}

            {/* 右手 */}
            {rightCharts.length > 0 && (
              <div className="pulse-detail-charts">
                <div className="pulse-detail-chart-head">右手脉象</div>
                {rightCharts.map((c, idx) => (
                  <div className="pulse-detail-chart" key={`right-${idx}`}>
                    <div className="pulse-detail-chart-title">{c.title}</div>
                    <ReactECharts option={c.option} style={{ height: 200, width: '100%' }} />
                  </div>
                ))}
              </div>
            )}

            {/* 三部表格（若后端提供对应 meta 数据）*/}
            {(pulseLeftMeta || pulseRightMeta) && (
              <div className="pulse-table-wrap">
                <table className="pulse-table">
                  <thead>
                    <tr>
                      <th colSpan={2}>三部</th>
                      <th>浮沉</th>
                      <th>虚实</th>
                      <th>迟数</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td rowSpan={3}>左手</td>
                      <td>寸</td>
                      <td>{pulseLeftMeta?.chenfu_left?.chenfu_zcun?.[0] ?? '-'}</td>
                      <td>{pulseLeftMeta?.xushi_left?.xushi_zcun?.[0] ?? '-'}</td>
                      <td>{pulseLeftMeta?.chishu_left?.chishu_zcun?.[0] ?? '-'}</td>
                    </tr>
                    <tr>
                      <td>关</td>
                      <td>{pulseLeftMeta?.chenfu_left?.chenfu_zguan?.[0] ?? '-'}</td>
                      <td>{pulseLeftMeta?.xushi_left?.xushi_zguan?.[0] ?? '-'}</td>
                      <td>{pulseLeftMeta?.chishu_left?.chishu_zguan?.[0] ?? '-'}</td>
                    </tr>
                    <tr>
                      <td>尺</td>
                      <td>{pulseLeftMeta?.chenfu_left?.chenfu_zchi?.[0] ?? '-'}</td>
                      <td>{pulseLeftMeta?.xushi_left?.xushi_zchi?.[0] ?? '-'}</td>
                      <td>{pulseLeftMeta?.chishu_left?.chishu_zchi?.[0] ?? '-'}</td>
                    </tr>

                    <tr>
                      <td rowSpan={3}>右手</td>
                      <td>寸</td>
                      <td>{pulseRightMeta?.chenfu_right?.chenfu_ycun?.[0] ?? '-'}</td>
                      <td>{pulseRightMeta?.xushi_right?.xushi_ycun?.[0] ?? '-'}</td>
                      <td>{pulseRightMeta?.chishu_right?.chishu_ycun?.[0] ?? '-'}</td>
                    </tr>
                    <tr>
                      <td>关</td>
                      <td>{pulseRightMeta?.chenfu_right?.chenfu_yguan?.[0] ?? '-'}</td>
                      <td>{pulseRightMeta?.xushi_right?.xushi_yguan?.[0] ?? '-'}</td>
                      <td>{pulseRightMeta?.chishu_right?.chishu_yguan?.[0] ?? '-'}</td>
                    </tr>
                    <tr>
                      <td>尺</td>
                      <td>{pulseRightMeta?.chenfu_right?.chenfu_ychi?.[0] ?? '-'}</td>
                      <td>{pulseRightMeta?.xushi_right?.xushi_ychi?.[0] ?? '-'}</td>
                      <td>{pulseRightMeta?.chishu_right?.chishu_ychi?.[0] ?? '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* 脏腑辨证综合分析（若提供）*/}
            {pulseAnalysis && (
              <div className="pulse-detail-analysis">
                <div className="pulse-detail-analysis-head">脏腑辨证综合分析</div>
                {pulseAnalysis?.CardioPulmonaryFunction && (
                  <>
                    <div className="pulse-detail-analysis-title">心肺功能：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.CardioPulmonaryFunction}</div>
                  </>
                )}
                {pulseAnalysis?.LiverGallbladderFunction && (
                  <>
                    <div className="pulse-detail-analysis-title">肝胆功能：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.LiverGallbladderFunction}</div>
                  </>
                )}
                {pulseAnalysis?.SpleenStomachFunction && (
                  <>
                    <div className="pulse-detail-analysis-title">脾胃功能：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.SpleenStomachFunction}</div>
                  </>
                )}
                {pulseAnalysis?.KidneyFunction && (
                  <>
                    <div className="pulse-detail-analysis-title">肾功能：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.KidneyFunction}</div>
                  </>
                )}
                {pulseAnalysis?.OverallCondition && (
                  <>
                    <div className="pulse-detail-analysis-title">全身状态：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.OverallCondition}</div>
                  </>
                )}
                <div className="pulse-detail-analysis-head">调理建议</div>
                {pulseAnalysis?.LivingRegulation && (
                  <>
                    <div className="pulse-detail-analysis-title">起居调理：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.LivingRegulation}</div>
                  </>
                )}
                {pulseAnalysis?.EmotionalRegulation && (
                  <>
                    <div className="pulse-detail-analysis-title">情志调理：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.EmotionalRegulation}</div>
                  </>
                )}
                {pulseAnalysis?.MedicinalRegulation && (
                  <>
                    <div className="pulse-detail-analysis-title">药物调理：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.MedicinalRegulation}</div>
                  </>
                )}
                {pulseAnalysis?.PointMassage && (
                  <>
                    <div className="pulse-detail-analysis-title">穴位推拿：</div>
                    <div className="pulse-detail-analysis-content">{pulseAnalysis?.PointMassage}</div>
                  </>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="tongue-item-constitution">
            <Empty description="暂无脉诊数据" image="https://gw.alipayobjects.com/zos/antfincdn/ZHrcdLPrvN/empty.svg" />
          </div>
        )}
      </div>

      <span className="report-page-footer" onClick={() => {
        history.push(`/regimen?reportId=${reportId}`);
      }}>体质调理</span>
    </div>
  );
}
