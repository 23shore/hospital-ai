import './index.less';

import { Layout, message, Spin, Modal, Input } from 'antd';
import { CloseOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { getAuthority } from '@/utils/authority';
import NoData from '@/components/NoData';
import { getLargeModelHisQuestion, getLargeModelQuestion, update, onDelete, getHealthChecks, delReport } from '@/services/AIChat';
import { useModel } from '@/hooks';
import HistoryModal from '../AiSelfTest/components/HistoryModal';

// 定义暴露给父组件的方法类型
export interface ChatHistoryRef {
  getList: () => void;
}

// 定义组件props类型
interface ChatHistoryProps {
  // 是否收起
  collapsed: boolean;
  // 会话id
  chatId: string;
  // 业务类别：知识问答：wd_model, AI诊室：zs_model, 智能开方：kf_model, 病例书写：bl_model,智能审方：sf_model,病历质控：zk_model,
  llmType: string;
  // 关闭
  onClose: () => void;
  // 选择对话
  onSelect: (data: any) => void;
  // 如果删除的是当前显示的会话，清空左侧会话记录
  onClear: (sessionId: string) => void;
}

const ChatHistory = forwardRef<ChatHistoryRef, ChatHistoryProps>((props, ref) => {
  const { collapsed, chatId, llmType = 'wd_model', onClose, onSelect, onClear } = props;

  // 模型
  const [model] = useModel();

  const [loading, setLoading] = useState<boolean>(true);

  const [list, setList] = useState<any[]>([]);

  const [checkedSessionId, setCheckedSessionId] = useState<string>(chatId || '');

  // 悬浮窗口相关状态
  const [showDropdown, setShowDropdown] = useState<string>(''); // 存储当前显示dropdown的messageId
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 体质自测历史报告
  const [historyModalVisible, setHistoryModalVisible] = useState<boolean>(false);
  const [historyModalReportId, setHistoryModalReportId] = useState<string>('');

  // 获取历史记录
  const getList = () => {
    setLoading(true);
    if (llmType === 'tz_model') {
      getHealthChecks({
        personId: getAuthority()?.personBasicInfo?.personId,
      }).then((res: any) => {
        setLoading(false);
        const { resultCode, resultObject } = res;
        if (resultCode === '0') {
          const { list } = resultObject;
          if (Array.isArray(list)) {
            setList(list);
          }
        }
      });
    } else {
      getLargeModelHisQuestion({
        personId: getAuthority()?.personBasicInfo?.personId,
        llmType,
      }).then((res: any) => {
        setLoading(false);
        const { resultCode, resultObject } = res;
        if (resultCode === '0') {
          const { result } = resultObject;
          if (Array.isArray(result)) {
            setList(result);
          }
        }
      });
    }
  };

  // 向父组件暴露方法
  useImperativeHandle(ref, () => ({
    getList,
  }));

  useEffect(() => {
    if (!collapsed) {
      getList();
      setCheckedSessionId(chatId);
    }
  }, [collapsed, chatId]);

  // 点击外部关闭悬浮窗口
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // 选择历史对话
  const onClickItem = (data: any) => {
    message.loading('加载中...', 0);
    getLargeModelQuestion({ sessionId: data.sessionId }).then((res: any) => {
      const { resultCode, resultObject, resultMsg } = res;
      message.destroy();
      if (resultCode === '0') {
        const { list } = resultObject;
        if (Array.isArray(list)) {
          const arr = list.map((item: any) => {
            return {
              ...item,
              content: item.message,
            };
          });
          onSelect(arr);
        }
      } else {
        message.error(resultMsg);
      }
    });
  };

  // 点击更多按钮
  const handleMoreClick = (e: React.MouseEvent, messageId: string) => {
    e.stopPropagation(); // 阻止事件冒泡
    setShowDropdown(showDropdown === messageId ? '' : messageId);
  };

  // 编辑功能
  const handleEdit = (msg: any) => {
    setShowDropdown('');

    let inputValue = msg.sessionName;

    Modal.confirm({
      icon: null,
      title: '重命名',
      content: (
        <div style={{ marginTop: '16px' }}>
          <Input
            defaultValue={msg.sessionName}
            placeholder="请输入新的对话名称"
            maxLength={100}
            onChange={e => {
              inputValue = e.target.value;
            }}
          />
        </div>
      ),
      okText: '确认',
      cancelText: '取消',
      onOk() {
        if (!inputValue || inputValue.trim() === '') {
          message.error('对话名称不能为空');
          return Promise.reject();
        }

        if (inputValue.trim() === msg.sessionName) {
          message.info('对话名称未发生变化');
          return false;
        }

        const params = {
          messageId: msg.messageId,
          sessionName: inputValue.trim(),
          personId: getAuthority()?.personBasicInfo?.personId,
        };

        update(params).then(() => {
          getList();
          message.success('重命名成功');
        });
        return false;
      },
      onCancel() {
        console.log('取消重命名');
      },
    });
  };

  // 删除功能
  const handleDelete = (msg: any) => {
    setShowDropdown('');

    let displayText = '';
    if (llmType !== 'tz_model') {
      // 截取消息内容，最多显示20个字符
      displayText = msg.message.length > 20 ? `${msg.message.substring(0, 20)}...` : msg.message;
    }
    Modal.confirm({
      icon: null,
      title: '删除',
      content: (
        <>
          删除【{llmType === 'tz_model' ? '该报告' : displayText}】吗？
          <br />
          删除后，该{llmType === 'tz_model' ? '报告' : '对话'}将不可恢复。
        </>
      ),

      onOk() {
        if (llmType === 'tz_model') {
          deleteReport(msg);
        } else {
          deleteSession(msg);
        }
      },
      onCancel() {
        console.log('取消删除');
      },
    });
  };

  // 删除对话
  const deleteSession = (msg: any) => {
    const params = {
      sessionId: msg.sessionId,
      personId: getAuthority()?.personBasicInfo?.personId,
    };

    onDelete(params).then(() => {
      getList();
      message.success('删除成功');
      // 如果删除的是当前显示的会话，清空左侧会话记录
      if (onClear) onClear(msg.sessionId);
      // 如果删除的是当前选中的会话，清空选中状态
      if (msg.sessionId === checkedSessionId) {
        setCheckedSessionId('');
      }
    });
  };

  // 删除报告
  const deleteReport = (item: any) => {
    const params = {
      reportId: item.reportId,
    };
    delReport(params).then(() => {
      getList();
      message.success('删除成功');
      // 如果删除的是当前显示的会话，清空左侧会话记录
      if (onClear) onClear(item.reportId);
    });
  };

  return (
    <Layout.Sider className="sider" collapsed={collapsed} collapsedWidth={0} width={315}>
      <div className="sider-header">
        <div className="title">{llmType === 'tz_model' ? '历史报告' : '历史对话'}</div>
        <CloseOutlined
          onClick={() => {
            onClose();
            setList([]);
          }}
        />
      </div>
      <Spin spinning={loading} delay={500}>
        <div className="history-list">
          {!loading && list.length === 0 && (
            <div className="no-data-wrap">
              <NoData />
            </div>
          )}

          {llmType !== 'tz_model' &&
            list.map((item: any, index: number) => {
              return (
                <div className="group-item" key={`group-item-${index}`}>
                  <div className="group-item-title">{item.groupName}</div>
                  {Array.isArray(item.messages) &&
                    item.messages.map((msg: any) => {
                      return (
                        <div
                          className={`history-item ${msg.sessionId === checkedSessionId && 'checked'} ${model}`}
                          key={msg.messageId}
                          onClick={() => {
                            setCheckedSessionId(msg.sessionId);
                            onClickItem(msg);
                          }}
                        >
                          <div className="history-item-text">{msg.sessionName || msg.message}</div>
                          <div className="more-btn-container">
                            <div className="more-btn" onClick={e => handleMoreClick(e, msg.messageId)}>
                              <div className="dot" />
                              <div className="dot" />
                              <div className="dot" />
                            </div>
                            {showDropdown === msg.messageId && (
                              <div className="dropdown-menu" ref={dropdownRef}>
                                <div
                                  className="dropdown-item"
                                  onClick={e => {
                                    e.stopPropagation();
                                    handleEdit(msg);
                                  }}
                                >
                                  <EditOutlined className="dropdown-icon" />
                                  重命名
                                </div>
                                <div
                                  className="dropdown-item delete"
                                  onClick={e => {
                                    e.stopPropagation();
                                    handleDelete(msg);
                                  }}
                                >
                                  <DeleteOutlined className="dropdown-icon" />
                                  删除
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              );
            })}

          {llmType === 'tz_model' &&
            list.map((item: any) => {
              return (
                <div
                  className={`history-item ${model}`}
                  key={item.reportId}
                  onClick={() => {
                    setHistoryModalVisible(true);
                    setHistoryModalReportId(item.reportId);
                  }}
                >
                  <div className="history-item-text">
                    <div>{item.typeName}</div>
                    <div className="history-item-time">{item.anylazeTime}</div>
                  </div>
                  <div className="more-btn-container">
                    <div className="more-btn" onClick={e => handleMoreClick(e, item.reportId)}>
                      <div className="dot" />
                      <div className="dot" />
                      <div className="dot" />
                    </div>
                    {showDropdown === item.reportId && (
                      <div className="dropdown-menu" ref={dropdownRef}>
                        <div
                          className="dropdown-item delete"
                          onClick={e => {
                            e.stopPropagation();
                            handleDelete(item);
                          }}
                        >
                          <DeleteOutlined className="dropdown-icon" />
                          删除
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
        {/* 体质自测 */}
        <HistoryModal
          visible={historyModalVisible}
          reportId={historyModalReportId}
          onCancel={() => {
            setHistoryModalVisible(false);
            setHistoryModalReportId('');
          }}
        />
      </Spin>
    </Layout.Sider>
  );
});

ChatHistory.displayName = 'ChatHistory';

export default ChatHistory;
