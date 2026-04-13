import React, { forwardRef, useImperativeHandle, useEffect, useState, useRef } from 'react';
import { Button, message, Modal, Radio, Spin } from 'antd';
import { CloseCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import PureModal from '@/components/PureModal';
import { useModel } from '@/hooks';
import { clearAllDefaultConsultants, deleteFamilyMember, getFamilyMemberDetail, getFamilyMembers, setDefaultConsultant } from '@/services/family';
import FormModal from '../FormModal';
import './index.less';

import userAvatar from '@/assets/image/AIChat/userAvatar.png';

// 定义组件暴露给父组件的方法接口
interface SelectUserModalRef {
  setCurrentSelectedUser: (userObj: any) => void;
}

interface SelectUserModalProps {
  visible: boolean;
  currentUser: any;
  onCancel: () => void;
  onConfirm: (user: any, isOpenModal?: boolean) => void;
}
const SelectUserModal = forwardRef<SelectUserModalRef, SelectUserModalProps>((props, ref) => {
  const { visible, currentUser, onCancel, onConfirm } = props;
  const [model] = useModel();
  // 咨询人列表
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // 当前选中的咨询人（还没有点击确定）
  const [currentSelectedUser, setCurrentSelectedUser] = useState<any>(currentUser);

  // 新增、编辑 咨询人
  const [visibleFormModal, setVisibleFormModal] = useState<boolean>(false);

  // 操作方式
  const [doType, setDoType] = useState<'add' | 'edit'>('add');

  // 新增、编辑 咨询人 弹窗 ref
  const formModalRef = useRef<any>(null);

  // 监听 visible 变化，获取用户列表
  useEffect(() => {
    if (visible) {
      setLoading(true);
      setCurrentSelectedUser(currentUser);
      getList();
    }
  }, [visible, currentUser]);


  // 监听 visible 变化，如果没有设置默认咨询人，把 不结合档案 设置为默认咨询人
  useEffect(() => {
    if (visible && list.length > 0) {
      if (list.every((item: any) => item.aiDefault !== 1) && !currentSelectedUser?.familyId) {
        setCurrentSelectedUser({
          ...currentSelectedUser,
          aiDefault: 1,
        });
      }
    }
  }, [visible, list]);

  // 获取当前登录人的全部家庭成员
  const getList = async () => {
    setLoading(true);
    const res = await getFamilyMembers({});
    setLoading(false);
    if (res.resultCode === '0') {
      // 把本人排在最前面
      const resList = res.resultObject || [];
      const _list = resList.filter((item: any) => item.relationship !== '本人');
      const selfUser = resList.find((item: any) => item.relationship === '本人');
      if (selfUser) {
        _list.unshift(selfUser);
      }
      setList(_list || []);
      return _list || [];
    }
    setList([]);
    message.error(res.resultMsg);
    return list || [];
  };

  // 删除某人
  const onDeleteOne = (item: any) => {
    Modal.confirm({
      title: '删除',
      content: item.hasHistory === 1 ? '该档案有历史记录，删除后无法恢复，确定删除吗？' : '确定删除吗？',
      onOk: () => {
        deleteFamilyMember({ familyId: item.familyId }).then(async (res) => {
          if (res.resultCode === '0') {
            message.success('删除成功');
            // 如果删除的是当前被选中的那个人
            if (currentSelectedUser?.familyId === item.familyId) {
              const list = await getList();
              if (list.some((item: any) => item.aiDefault === 1)) {
                setCurrentSelectedUser({});
              } else {
                setCurrentSelectedUser({ aiDefault: 1 });
              }
            }
            // 如果删除的是父级已选中的人，需求清除外面已选中的人
            if (currentUser?.familyId === item.familyId) {
              onConfirm({}, true);
            }
          } else {
            message.error(res.resultMsg);
          }
        });
      },
    });
  };

  // 处理取消
  const handleCancel = () => {
    onCancel();
    setLoading(true);
    setList([]);
  };

  // 处理确认
  const handleConfirm = async () => {
    // 如果没有本人信息，强制新增本人信息
    if (list.length === 0) {
      message.warning('请先新增本人信息');
      setDoType('add');
      setVisibleFormModal(true);
      return;
    }
    // 不结合档案 的话，直接抛出
    if (!currentSelectedUser?.familyId) {
      if (currentSelectedUser?.aiDefault === 1) {
        // 删除默认联系人绑定关系
        const res = await clearAllDefaultConsultants({});
        if (res.resultCode !== '0') {
          message.error(res.resultMsg);
        }
      }
      onConfirm(currentSelectedUser);
      return;
    }
    if (!currentSelectedUser?.height || !currentSelectedUser?.weight) {
      message.warning('请先填写档案身高、体重信息');
      setDoType('edit');
      setVisibleFormModal(true);
      return;
    }
    // 如果设为默认咨询人
    if (currentSelectedUser?.aiDefault === 1) {
      const res = await setDefaultConsultant({ familyId: currentSelectedUser?.familyId });
      if (res.resultCode === '0') {
        // 获取当前登录人的全部家庭成员
        getList();
        currentSelectedUser.aiDefault = 1;
        setCurrentSelectedUser(currentSelectedUser);
        onConfirm(currentSelectedUser);
      } else {
        message.error(res.resultMsg);
      }
    } else {
      onConfirm(currentSelectedUser);
    }
  };

  // 处理用户点击
  const handleUserClick = (item: any) => {
    getFamilyMemberDetail({ familyId: item.familyId }).then((res: any) => {
      if (res.resultCode === '0') {
        setCurrentSelectedUser(res.resultObject || {});
      } else {
        message.error(res.resultMsg);
      }
    });
  };

  // 处理默认咨询人选择
  const handleDefaultChange = () => {
    setCurrentSelectedUser({
      ...currentSelectedUser,
      aiDefault: currentSelectedUser?.aiDefault === 1 ? 0 : 1,
    });
  };

  const setFieldsValueApi = (values: any) => {
    formModalRef.current?.setFieldsValue(values);
  };

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    setCurrentSelectedUser,
    setVisibleFormModal,
    setDoType,
    setIsDisabledSelfRelationship: formModalRef.current?.setIsDisabledSelfRelationship,
    setFieldsValue: setFieldsValueApi,
    getSelfUserInfo: formModalRef.current?.getSelfUserInfo,
  }));

  return (
    <>
      <PureModal
        className={`userModalWrap ${model}`}
        title="咨询人档案"
        width={600}
        open={visible}
        zIndex={1000}
        footer={
          <div className="userModalWrap-footer">
            <Button onClick={handleCancel}>
              取消
            </Button>
            {
              currentSelectedUser?.familyId &&
              <Button
                onClick={() => {
                  setDoType('edit');
                  setVisibleFormModal(true);
                }}
              >
                编辑
              </Button>
            }
            <Button type="primary" onClick={handleConfirm}>
              确定
            </Button>
          </div>
        }
        onCancel={handleCancel}
      >
        <div className="umTitle">请选择咨询人档案</div>
        <div className="umDesc">提供个性化回复和资料自动归档</div>
        <Spin spinning={loading}>
          <div className="userList">
            {
              list.map((item: any) => (
                <div
                  className={`userItem ${currentSelectedUser?.familyId === item?.familyId ? 'active' : ''}`}
                  key={item?.id}
                  onClick={() => handleUserClick(item)}
                >
                  <img src={item.avatarUrl || userAvatar} alt="" />
                  <div>
                    {item.relationship === '本人' ? '本人' : item.personName}
                  </div>
                  {
                    item.relationship !== '本人' &&
                    <CloseCircleOutlined
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteOne(item);
                      }}
                    />
                  }
                </div>
              ))
            }
            {/* 不结合档案 */}
            <div
              className={`userItem ${!currentSelectedUser?.familyId ? 'active' : ''}`}
              onClick={() => {
                // 如果没有默认咨询人，那么需要将 不结合档案 设置为默认
                if (list.some((item: any) => item.aiDefault === 1)) {
                  setCurrentSelectedUser({});
                } else {
                  setCurrentSelectedUser({ aiDefault: 1 });
                }
              }}
            >
              <img src={userAvatar} alt="" />
              <div>不结合档案</div>
            </div>
            {/* 添加 */}
            <div
              className={`addUserItem ${list.length >= 10 ? 'disabled' : ''}`}
              onClick={() => {
                if (list.length >= 10) {
                  message.warning('最多只能添加10个档案');
                  return;
                }
                setDoType('add');
                setVisibleFormModal(true);
              }}
            >
              <PlusCircleOutlined />
            </div>
          </div>
          <div className="umRadio">
            <Radio
              checked={currentSelectedUser?.aiDefault === 1}
              onChange={handleDefaultChange}
            >
              设为默认咨询人
            </Radio>
          </div>
        </Spin>
      </PureModal>

      <FormModal
        ref={formModalRef}
        visible={visibleFormModal}
        doType={doType}
        familyId={currentSelectedUser?.familyId}
        onCancel={() => {
          setVisibleFormModal(false);
        }}
        onSubmit={(values) => {
          setCurrentSelectedUser(values);
          getList();
          setVisibleFormModal(false);
          if (!visible) {
            onConfirm(values);
          }
        }}
      />
    </>
  );
});

export default SelectUserModal;
