// 咨询人选择按钮 + 相关弹窗
import React, { forwardRef, Fragment, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Button, message } from 'antd';
import { RightOutlined } from '@ant-design/icons';
import SelectUserModal from './SelectUserModal';
import { checkProfileExists, getFamilyMembers } from '@/services/family';

import './index.less';

interface SelectUserModalRef {
  [key: string]: any;
}

interface SelectUserModalProps {
  disabled: boolean;
  loading: boolean;
  currentUser: any;
  onChange: (user: any) => void;
  getSelfData: () => void;
}

const UserSelectButton = forwardRef<SelectUserModalRef, SelectUserModalProps>((props, ref) => {
  const { disabled, loading, currentUser: currentUserProps, onChange, getSelfData } = props;

  // 当前选中的咨询人
  const [currentUser, setCurrentUser] = useState<any>(currentUserProps);

  const [visibleUserModal, setVisibleUserModal] = useState<boolean>(false);

  const selectUserModalRef = useRef<any>(null);

  // 初始化
  useEffect(() => {
    // 检查档案是否存在
    checkExists();
    getSelfData();
  }, []);

  // 设置当前咨询人
  useEffect(() => {
    setCurrentUser(currentUserProps);
  }, [currentUserProps]);

  // 检查档案是否存在
  const checkExists = async () => {
    const res = await checkProfileExists({});
    if (res.resultCode === '0') {
      if (res.resultObject.exists === 1) {
        // 如果没有身高体重，提示完善
        if (!res.resultObject.memberProfile.weight || !res.resultObject.memberProfile.height) {
          message.warning('请先完善本人体重、身高信息');
          selectUserModalRef.current?.setDoType('edit');
          selectUserModalRef.current?.setVisibleFormModal(true);
          selectUserModalRef.current?.setCurrentSelectedUser(res.resultObject.memberProfile);
        }
        // 直接回显
        setCurrentUser(res.resultObject.memberProfile);
        onChange(res.resultObject.memberProfile);
      } else {
        // 查询一下档案人员列表
        // ①如果没有本人信息：打开新增窗口去新增本人信息；
        // ②如果有本人信息并且为完善体重、身高，就打开本人的编辑窗口去完善；
        // ③如果有本人信息并且体重、身高已完善，啥事不做；
        const mbRes = await getFamilyMembers({});
        if (mbRes.resultCode === '0') {
          const memberList = mbRes.resultObject || [];
          const selfUser = memberList.find((item: any) => item.relationship === '本人');
          if (selfUser) {
            if (!selfUser.weight || !selfUser.height) {
              // ②如果有本人信息并且为完善体重、身高，就打开本人的编辑窗口去完善；
              message.warning('请先完善本人体重、身高信息');
              selectUserModalRef.current?.setDoType('edit');
              selectUserModalRef.current?.setCurrentSelectedUser(selfUser);
              selectUserModalRef.current?.setVisibleFormModal(true);
              setTimeout(() => {
                selectUserModalRef.current?.setIsDisabledSelfRelationship(true);
                selectUserModalRef.current?.setFieldsValue({
                  relationship: '本人',
                });
              }, 100);
            } else {
              // ③如果有本人信息并且体重、身高已完善，啥事不做；
            }
          } else {
            // ①如果没有本人信息：打开新增窗口去新增本人信息；
            message.warning('请先新增本人信息');
            selectUserModalRef.current?.setDoType('add');
            selectUserModalRef.current?.setCurrentSelectedUser({});
            selectUserModalRef.current?.setVisibleFormModal(true);
            setTimeout(() => {
              selectUserModalRef.current?.setIsDisabledSelfRelationship(true);
              selectUserModalRef.current?.setFieldsValue({
                relationship: '本人',
              });
              selectUserModalRef.current?.getSelfUserInfo();
            }, 100);
            setCurrentUser({});
            onChange({});
          }
        } else {
          setCurrentUser({});
          onChange({});
        }
      }
    } else {
      if (res.resultMsg.includes('本人档案不存在')) {
        selectUserModalRef.current?.setDoType('add');
        selectUserModalRef.current?.setVisibleFormModal(true);
        setTimeout(() => {
          selectUserModalRef.current?.setIsDisabledSelfRelationship(true);
          selectUserModalRef.current?.setFieldsValue({
            relationship: '本人',
          });
          selectUserModalRef.current?.getSelfUserInfo();
        }, 100);
      }
      setCurrentUser({});
      onChange({});
    }
  };

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    setVisibleFormModal: selectUserModalRef.current?.setVisibleFormModal,
    setCurrentSelectedUser: selectUserModalRef.current?.setCurrentSelectedUser,
    setDoType: selectUserModalRef.current?.setDoType,
    setIsDisabledSelfRelationship: selectUserModalRef.current?.setIsDisabledSelfRelationship,
    setFieldsValue: selectUserModalRef.current?.setFieldsValue,
    getSelfUserInfo: selectUserModalRef.current?.getSelfUserInfo,
  }));

  return (
    <Fragment>
      <Button
        className="model-btn user-select-btn"
        type="default"
        shape="round"
        size="small"
        icon={<RightOutlined />}
        iconPosition="end"
        disabled={disabled}
        loading={loading}
        onClick={() => {
          setVisibleUserModal(!visibleUserModal);
        }}
      >
        {
          currentUser?.personName ?
            `为${currentUser?.relationship === '本人' ? '本人' : currentUser?.personName}咨询` :
            '未选择咨询人'
        }
      </Button>

      <SelectUserModal
        ref={selectUserModalRef}
        visible={visibleUserModal}
        currentUser={currentUser}
        onCancel={() => {
          setVisibleUserModal(false);
        }}
        onConfirm={(user, isOpenModal = false) => {
          getSelfData();
          setVisibleUserModal(isOpenModal);
          setCurrentUser(user);
          onChange(user);
        }}
      />
    </Fragment>
  );
});

export default UserSelectButton;
