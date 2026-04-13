// 智能体申请详情
import './index.less';

import React, { useEffect, useRef, useState } from 'react';
import {
  ProForm,
  ProFormCheckbox,
  ProFormDatePicker,
  ProFormInstance,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-components';
import PureModal from '../../components/PureModal';
import { getAgentApplyDetail } from '@/services/AIManager';
import { getAuthority } from '@/utils/authorityAiManager';
import { Alert, Spin } from 'antd';

const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
};

export default function DetailModal(props: { visible: boolean; data: any; onCancel: () => void }) {
  const { visible, data, onCancel } = props;
  const formRef = useRef<ProFormInstance>(null);

  const [loading, setLoading] = useState<boolean>(false);

  const getDetail = async () => {
    setLoading(true);
    const res = await getAgentApplyDetail({ id: data.id });
    setLoading(false);
    const { resultCode, resultObject } = res || {};
    if (resultCode === '0') {
      formRef.current?.setFieldsValue({
        ...resultObject,
        accessType: resultObject.accessType?.split(',') || [],
      });
    }
  };

  useEffect(() => {
    if (data?.id) {
      getDetail();
    }
  }, [visible]);
  return (
    visible && (
      <PureModal
        className="work-detail-modal-wrap"
        width={600}
        title="查看申请"
        open={visible}
        footer={false}
        onCancel={onCancel}
        isDetail
      >
        <Spin spinning={loading}>
          <ProForm
            formRef={formRef}
            {...formLayout}
            layout="horizontal"
            submitter={false}
            initialValues={{ userName: getAuthority()?.userName || '登录人员' }}
          >
            {data?.applyStatus === '1' && (
              <Alert
                type="warning"
                message={
                  <>
                    <ProFormDatePicker
                      label="有效期至"
                      name="validEndTime"
                      fieldProps={{
                        format: 'YYYY-MM-DD',
                      }}
                      readonly
                    />
                  </>
                }
              />
            )}
            {data?.applyStatus === '2' && (
              <Alert
                type="error"
                message={
                  <>
                    <ProFormDatePicker
                      label="拒绝时间"
                      name="auditTime"
                      fieldProps={{
                        format: 'YYYY-MM-DD HH:mm',
                      }}
                      readonly
                    />
                    <ProFormText label="拒绝原因" name="rejectReason" readonly />
                  </>
                }
              />
            )}
            {data?.applyStatus === '3' && (
              <Alert
                type="info"
                message={
                  <>
                    <ProFormDatePicker
                      label="取消日期"
                      name="cancelTime"
                      fieldProps={{
                        format: 'YYYY-MM-DD',
                      }}
                      readonly
                    />
                    <ProFormText label="取消原因" name="cancelReason" readonly />
                  </>
                }
              />
            )}
            <ProFormText label="申请人" name="userName" readonly />
            <ProFormText label="智能体" name="agentName" readonly />
            <ProFormDatePicker
              fieldProps={{
                format: 'YYYY-MM-DD',
              }}
              label="申请时间"
              name="applyTime"
              readonly
            />
            <ProFormTextArea label="申请理由" name="applyReason" readonly />
            <ProFormTextArea label="使用场景" name="useScenario" readonly />
            {data?.applyStatus === '1' && (
              <ProFormCheckbox.Group
                label="接入方式"
                name="accessType"
                options={[
                  { label: 'API', value: '1' },
                  { label: 'SDK', value: '2' },
                ]}
                readonly
              />
            )}
          </ProForm>
        </Spin>
      </PureModal>
    )
  );
}
