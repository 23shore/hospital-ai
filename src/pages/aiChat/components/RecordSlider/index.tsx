/* eslint-disable no-nested-ternary */
import React, { useEffect, useState } from 'react';
import { Layout, message } from 'antd';
import { CloseOutlined, DownloadOutlined } from '@ant-design/icons';
import './index.less';
import ReactECharts from 'echarts-for-react';
import { getAnalysisReport } from '@/services/AIChat';
import dayjs from 'dayjs';

const RecordSlider = (props: { collapsed: boolean; onClose: () => void; messageId: string; scrollToBottom: boolean }) => {
  const { collapsed, onClose, messageId, scrollToBottom } = props;

  const [option, setOption] = useState<any>({});
  const [categoryOption, setCategoryOption] = useState<any>({});
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (messageId && !collapsed) {
      getRecordDetail();
    }
    if (scrollToBottom) {
      const scrollBottom = document.getElementById('record-scroll-bottom');
      if (scrollBottom) {
        scrollBottom.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
      }
    }
  }, [collapsed, messageId, scrollToBottom]);

  const getRecordDetail = async () => {
    if (!messageId) {
      message.error('会话ID不存在');
      return;
    }

    setLoading(true);
    try {
      const response = await getAnalysisReport(messageId);

      if (response.resultCode === '0') {
        const data = response.resultObject;
        setReportData(data);

        // 生成环形图配置
        generatePieChart(data);
        // 生成折线图配置
        generateLineChart(data);
      } else {
        message.error(response.resultMsg || '获取分析报告失败');
      }
    } catch (error) {
      console.error('获取分析报告错误:', error);
      message.error('获取分析报告失败');
    } finally {
      setLoading(false);
      setTimeout(() => {
        if (scrollToBottom) {
          const scrollBottom = document.getElementById('record-scroll-bottom');

          if (scrollBottom) {
            // 滚动到离顶部100px的位置
            scrollBottom.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
          }
        }
      }, 800);
    }
  };

  // 生成环形图配置
  const generatePieChart = (data: any) => {
    const pieOption = {
      title: {
        show: false,
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'horizontal',
        bottom: 12,
        left: 'center',
        itemWidth: 12,
        itemHeight: 12,
        textStyle: {
          fontSize: 12,
          color: '#666',
        },
      },
      series: [
        {
          name: '质控问题',
          type: 'pie',
          radius: ['50%', '70%'],
          center: ['50%', '45%'],
          data: [
            { value: data.severeCount || 0, name: '严重', itemStyle: { color: '#EA4646' } },
            { value: data.generalCount || 0, name: '一般', itemStyle: { color: '#FF9900' } },
            { value: data.minorCount || 0, name: '轻微', itemStyle: { color: '#62CD74' } },
            { value: data.qualifiedCount || 0, name: '合格', itemStyle: { color: '#507AFC' } },
          ],
          label: {
            show: false,
          },
          labelLine: {
            show: false,
          },
          emphasis: {
            show: false,
          },
        },
        // 添加中心文字
        {
          type: 'pie',
          radius: ['0%', '45%'],
          center: ['50%', '45%'],
          data: [
            {
              value: 1,
              itemStyle: {
                color: 'transparent',
              },
            },
          ],
          tooltip: {
            show: false,
          },
          label: {
            show: true,
            position: 'center',
            // eslint-disable-next-line object-shorthand
            formatter: function () {
              return `{percent|${data.qualificationRate || 0}%}\n{rate|合格率}`;
            },
            rich: {
              percent: {
                fontSize: 14,
                color: '#3d3d3d',
                lineHeight: 30,
              },
              rate: {
                fontSize: 14,
                color: '#3d3d3d',
                lineHeight: 20,
              },
            },
          },
          labelLine: {
            show: false,
          },
        },
      ],
    };
    setOption(pieOption);
  };

  // 生成折线图配置
  const generateLineChart = (data: any) => {
    const lineOption = {
      title: {
        show: false,
      },
      tooltip: {
        trigger: 'axis',
        formatter: '{b}: {c}',
      },
      grid: {
        left: '10%',
        right: '10%',
        top: '15%',
        bottom: '15%',
      },
      xAxis: {
        type: 'category',
        data: ['安全性', '规范性', '完整性', '逻辑性'],
        axisLine: {
          lineStyle: {
            color: '#ddd',
          },
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          fontSize: 12,
          color: '#666',
        },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 10,
        interval: 2,
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          fontSize: 12,
          color: '#666',
        },
        splitLine: {
          lineStyle: {
            color: '#f0f0f0',
            type: 'dashed',
          },
        },
      },
      series: [
        {
          name: '评分',
          type: 'line',
          data: [data.safetyCount || 0, data.standardizationCount || 0, data.completenessCount || 0, data.logicalCount || 0],
          smooth: false,
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: {
            color: '#507AFC',
          },
          lineStyle: {
            color: '#507AFC',
            width: 3,
          },
        },
      ],
    };
    setCategoryOption(lineOption);
  };

  const onDownload = async () => {
    if (!messageId) {
      message.error('会话ID不存在，无法下载');
      return;
    }

    try {
      message.loading('正在生成报告...', 0);

      // 调用下载接口
      const response = await fetch('/app/modelReviewPre/downloadPdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messageId,
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('下载失败');
      }

      // 获取文件名
      const contentDisposition = response.headers.get('content-disposition');
      let filename = 'report.pdf';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
          filename = decodeURIComponent(filename);
        }
      }

      // 创建blob并下载
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      message.destroy();
      message.success('下载成功');
    } catch (error) {
      message.destroy();
      console.error('下载错误:', error);
      message.error('下载失败，请重试');
    }
  };

  return (
    <Layout.Sider className="record-detail-wrap" collapsed={collapsed} collapsedWidth={0} width={315}>
      <div className="sider-header">
        <div className="title">质控详情</div>
        <CloseOutlined
          onClick={() => {
            onClose();
          }}
        />
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-text">正在加载分析报告...</div>
        </div>
      ) : reportData ? (
        <>
          <div className="record-title">
            门诊病历_{reportData.patientName}_{dayjs(reportData.visitTime).format('YYYYMMDD')}
          </div>

          <div className="record-user">
            <div className="record-user-info">
              <div className="record-user-info-item-label">患者信息</div>
              <div className="record-user-info-item-value">
                {reportData.patientName || '未知'} {reportData.gender || ''} {reportData.age || ''}岁
              </div>
            </div>
            <div className="record-user-info">
              <div className="record-user-info-item-label">就诊科室</div>
              <div className="record-user-info-item-value">{reportData.department || '未知'}</div>
            </div>

            <div className="record-user-info">
              <div className="record-user-info-item-label">就诊日期</div>
              <div className="record-user-info-item-value">{reportData.visitTime || '未知'}</div>
            </div>

            <div className="record-user-info">
              <div className="record-user-info-item-label">接诊医生</div>
              <div className="record-user-info-item-value">{reportData.doctorName || '未知'}</div>
            </div>

            <div className="record-user-info">
              <div className="record-user-info-item-label">页数/大小</div>
              <div className="record-user-info-item-value">{reportData.fileSize}</div>
            </div>
          </div>

          <div className="record-title">质控问题统计</div>

          <div className="record-problem-echarts">
            <ReactECharts option={option} style={{ width: '100%', height: '197px' }} />
          </div>

          <div className="record-category-echarts">
            <ReactECharts option={categoryOption} style={{ width: '100%', height: '197px' }} />
          </div>

          <div className="record-title" id="record-scroll-bottom">
            质控标准
          </div>

          {reportData.standards &&
            reportData.standards.length > 0 &&
            reportData.standards.map((standard: any, index: number) => (
              <div className="record-book-item" key={index}>
                <div className="record-book-item-title">{standard}</div>
              </div>
            ))}

          <div className="record-footer">
            <div className="record-btn" onClick={onDownload}>
              <DownloadOutlined />
              下载报告
            </div>
          </div>
        </>
      ) : (
        <div className="no-data-container">
          <div className="no-data-text">暂无分析报告数据</div>
        </div>
      )}

      <div className="record-footer" style={{ visibility: 'hidden' }}>
        占位
      </div>
    </Layout.Sider>
  );
};

export default RecordSlider;
