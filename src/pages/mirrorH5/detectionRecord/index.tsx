/*
 * @Author: Marshall Wang wang.minhua3@iwhalecloud.com
 * @Date: 2025-10-25 23:06:04
 * @LastEditors: Marshall Wang wang.minhua3@iwhalecloud.com
 * @LastEditTime: 2025-10-26 20:14:27
 * @FilePath: /hospital-ai-helper/src/pages/mirrorH5/detectionRecord/index.tsx
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import './index.less';
import React, { useEffect, useState } from 'react';
import { history, useSearchParams } from 'umi';
import InfiniteScroll from 'react-infinite-scroll-component';
import { Skeleton, Spin } from 'antd';
import { getHealthChecks } from '@/services/AIChat';
import NoData from '@/components/NoData';

export default function DetectionRecord() {
  const [searchParams] = useSearchParams();
  const personId = searchParams.get('personId') || ''; // 测试用-1980529384471060481
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<any[]>([]);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const loadMoreData = async () => {
    if (loading) {
      return;
    }
    setLoading(true);
    const res = await getHealthChecks({
      personId,
      current: page,
      pageSize: 10,
    });
    const { resultCode, resultObject } = res;
    setLoading(false);
    if (resultCode === '0') {
      const results = Array.isArray(resultObject?.list) ? resultObject?.list : [];
      setData([...data, ...results]);
      setPage(page + 1);
      setHasMore(resultObject.hasNextPage);
    }
  };

  useEffect(() => {
    loadMoreData();
  }, []);
  useEffect(() => {
    document.title = '检测记录';
  }, []);

  return (
    <InfiniteScroll
      className="detectionRecordContainer"
      dataLength={data.length}
      next={loadMoreData}
      hasMore={hasMore}
      loader={<Skeleton paragraph={{ rows: 1 }} active />}
      // endMessage={<Divider plain>加载完毕</Divider>}
      scrollableTarget="scrollableDiv"
    >
      {data?.length > 0 ? (
        data?.map((item: any) => (
          <div
            className="recordCard"
            key={item?.reportId}
            onClick={() => history.push(`/mirrorH5/corporeityReport?reportId=${item?.reportId}`)}
          >
            <div className="recordCardTitle">
              <span className="recordCardTitleTypeName">{item?.typeName}</span>
              <span className="recordCardTitleTime">{item?.anylazeTime}</span>
            </div>
            <div className="recordCardContent">
              诊断完成，请点击<span>查看详情</span>
            </div>
          </div>
        ))
      ) : (
        <Spin spinning={loading}>
          <div className="no-data-wrap">
            <NoData text={loading ? '加载中...' : '暂无数据'} />
          </div>
        </Spin>
      )}
    </InfiniteScroll>
  );
}
