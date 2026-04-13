// 查看
import React, { Fragment, useEffect, useState } from 'react';
import { Avatar, Button, Col, Divider, Row, Skeleton, Tooltip } from 'antd';
import { getApplyDetailInfo } from '@/services/AIManager';
import './index.less';

import PureModal from '@/pages/aiManager/components/PureModal';
import ResolveModal from '@/pages/aiManager/audit/ResolveModal';
import RejectModal from '@/pages/aiManager/audit/RejectModal';
import PureTag from '@/pages/aiManager//components/PureTag';

// 素材
import userAvatar from '@/assets/image/aiManager/userAvatar.png';


export default function Index({
  visible,
  rowData,
  doType,
  onOk,
  onCancel,
}: {
  visible: boolean;
  rowData: any;
  doType: 'audit' | 'view';
  onOk: (rowData: any) => void;
  onCancel: () => void;
}) {
  const [visibleResolve, setVisibleResolve] = useState<boolean>(false);

  const [visibleReject, setVisibleReject] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);

  const [data, setData] = useState<any>({});

  useEffect(() => {
    if (visible) {
      getDetail();
    }
  }, [visible]);

  const getDetail = async () => {
    setLoading(true);
    const res = await getApplyDetailInfo({
      applyId: rowData?.id,
    });
    if (res.resultCode === '0') {
      setData(res?.resultObject || {});
    }
    setLoading(false);
  };

  // 审核通过
  const onResolve = () => {
    setVisibleResolve(true);
  };

  // 拒绝
  const onReject = () => {
    setVisibleReject(true);
  };

  // 审核通过-回调
  const onResolveOk = () => {
    setVisibleResolve(false);
    // applyStatus 申请状态：0-待审核，1-已批准，2-已拒绝，3-已取消，4-已过期
    onOk({ ...rowData, applyStatus: 1 });
    onCancel();
  };

  const onResolveCancel = () => {
    setVisibleResolve(false);
  };

  // 拒绝-回调
  const onRejectOk = () => {
    setVisibleReject(false);
    // applyStatus 申请状态：0-待审核，1-已批准，2-已拒绝，3-已取消，4-已过期
    onOk({ ...rowData, applyStatus: 2 });
    onCancel();
  };

  const onRejectCancel = () => {
    setVisibleReject(false);
  };

  return (
    visible &&
    <Fragment>
      <PureModal
        open={visible}
        title="查看"
        width={800}
        footer={
          // applyStatus 申请状态：0-待审核，1-已批准，2-已拒绝，3-已取消，4-已过期
          doType === 'audit' && rowData?.applyStatus === 0 ?
            <Fragment>
              <Button onClick={onReject}>
                拒绝
              </Button>
              <Button type="primary" onClick={onResolve}>
                审核通过
              </Button>
            </Fragment> : null
        }
        onCancel={onCancel}
      >
        <Skeleton loading={loading}>
          <Row className="audit-handle-modal">
            <Col span={10} style={{ paddingRight: '20px' }}>
              <h1 className="b-title">申请人信息</h1>
              <div className="msg-block">
                <div className="user-info">
                  <div className="avatar">
                    <Avatar src={userAvatar} size={48} />
                  </div>
                  <div className="info">
                    <div className="name">{data?.userName}</div>
                    <p className="email">{data?.email || <span>暂无邮箱</span>}</p>
                    <div className="state">
                      {
                        data.applyStatus === 1 && <PureTag type="primary" text="已批准" />
                      }
                      {
                        data.applyStatus === 2 && <PureTag type="warning" text="已拒绝" />
                      }
                    </div>
                  </div>
                </div>
                <Divider />
                {
                  data?.deptName &&
                  <div className="item">
                    <span>科室</span>
                    <div>{data?.deptName}</div>
                  </div>
                }
                <div className="item">
                  <span>注册时间</span>
                  <div>{data?.createdDate}</div>
                </div>
                {
                  data.applyStatus === 2 &&
                  <>
                    <div className="item">
                      <span>拒绝时间</span>
                      <div>{data?.rejectTime}</div>
                    </div>
                    <div className="other">
                      <span>拒绝原因</span>
                      <div>{data?.rejectReason}</div>
                    </div>
                  </>
                }
              </div>
            </Col>
            <Col span={14}>
              <h1 className="b-title">申请信息</h1>
              <div className="msg-block">
                <div className="item">
                  <span>申请智能体：</span>
                  <div>{data?.agentName}</div>
                </div>
                <div className="item">
                  <span>申请时间：</span>
                  <div>{data?.applyTime}</div>
                </div>
                <div className="item">
                  <span>接入方式：</span>
                  <div>{data?.accessType?.replace('/', ',')}</div>
                </div>
                <div className="item">
                  <span>申请理由：</span>
                  <div>{data?.applyReason}</div>
                </div>
                <div className="item">
                  <span>使用场景：</span>
                  <div>{data?.useScenario}</div>
                </div>

                {
                  data.applyStatus === 1 &&
                  <Fragment>
                    <div className="item">
                      <span>APPID：</span>
                      <div>{data?.appId}</div>
                    </div>
                    <div className="item">
                      <span>apiKey：</span>
                      <div className="ell-one-line">
                        <Tooltip placement="top" title={data?.appKey}>
                          {data?.appKey}
                        </Tooltip>
                      </div>
                    </div>
                  </Fragment>
                }
              </div>
            </Col>
          </Row>
        </Skeleton>
      </PureModal>

      {/* 审核通过 */}
      <ResolveModal
        visible={visibleResolve}
        rowData={{
          id: rowData?.id,
          agentName: data?.agentName,
          accessType: data?.accessType,
          apiGuideUrl: data?.apiGuideUrl,
          sdkGuideUrl: data?.sdkGuideUrl,
        }}
        onOk={onResolveOk}
        onCancel={onResolveCancel}
      />


      {/* 审核驳回 */}
      <RejectModal
        visible={visibleReject}
        rowData={{
          id: rowData?.id,
        }}
        onOk={onRejectOk}
        onCancel={onRejectCancel}
      />
    </Fragment>
  );
}
