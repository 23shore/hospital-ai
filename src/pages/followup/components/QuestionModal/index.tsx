/* eslint-disable react/react-in-jsx-scope */
import {
  Modal,
  Select,
  Input,
  Checkbox,
  Row,
  Col,
  message,
  Button,
  Empty,
  Spin,
} from 'antd';
import { ReloadOutlined, MinusCircleFilled } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import {
  getQuestionnaireList,
  getQuestionnaireClassList,
} from '../../../../services/followup';
import './index.less';

const { Search } = Input;

const QuestionModal = (props: any) => {
  const { open, onCancel, onConfirm, selectedIds = [] } = props;
  const [questionnaireList, setQuestionnaireList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedQuestionnaires, setSelectedQuestionnaires] = useState<
    string[]
  >([]);
  const [classList, setClassList] = useState<any[]>([]);
  const [searchParams, setSearchParams] = useState({
    classId: null,
    name: '',
  });

  // 获取问卷分类列表
  const fetchClassList = async () => {
    try {
      const response = await getQuestionnaireClassList();
      if (response.resultCode === '0') {
        setClassList(response.resultObject || []);
      } else {
        message.error(response.resultMsg || '获取分类列表失败');
      }
    } catch (error) {
      message.error('获取分类列表失败');
      console.error('获取分类列表失败:', error);
    }
  };

  // 获取问卷列表
  const fetchQuestionnaireList = async (params?: any) => {
    try {
      setLoading(true);
      const searchData = params || searchParams;
      const response = await getQuestionnaireList(searchData);
      if (response.resultCode === '0') {
        setQuestionnaireList(response.resultObject || []);
      } else {
        message.error(response.resultMsg || '获取问卷列表失败');
      }
    } catch (error) {
      message.error('获取问卷列表失败');
      console.error('获取问卷列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时获取问卷列表和分类列表，并设置默认选中项
  useEffect(() => {
    if (open) {
      fetchClassList();
      fetchQuestionnaireList();
      // 设置默认选中的问卷
      setSelectedQuestionnaires(selectedIds);
    }
  }, [open, selectedIds]);

  // 当问卷列表更新时，确保已选择的问卷仍然保持选中状态
  useEffect(() => {
    if (questionnaireList.length > 0 && selectedIds.length > 0) {
      // 过滤出在问卷列表中存在的已选择ID
      const validSelectedIds = selectedIds.filter((id: string) =>
        questionnaireList.some(item => item.id === id)
      );
      setSelectedQuestionnaires(validSelectedIds);
    }
  }, [questionnaireList, selectedIds]);

  const handleRefresh = () => {
    // 清空搜索条件并触发搜索
    const newParams = {
      classId: null,
      name: '',
    };
    setSearchParams(newParams);
    fetchQuestionnaireList(newParams);
  };

  // 处理搜索
  const handleSearch = (value: string) => {
    const newParams = { ...searchParams, name: value };
    setSearchParams(newParams);
    fetchQuestionnaireList(newParams);
  };

  // 处理分类变化
  const handleClassChange = (value: any) => {
    const newParams = { ...searchParams, classId: value };
    setSearchParams(newParams);
    fetchQuestionnaireList(newParams);
  };

  // 确认选择
  const handleConfirm = () => {
    if (selectedQuestionnaires.length === 0) {
      message.warning('请至少选择一个问卷');
      return;
    }

    const selectedItems = questionnaireList.filter(item =>
      selectedQuestionnaires.includes(item.id)
    );
    onConfirm?.(selectedItems);
    onCancel?.();
  };

  // 取消选择
  const handleCancel = () => {
    setSelectedQuestionnaires([]);
    onCancel?.();
  };

  return (
    <Modal
      style={{ top: 40 }}
      width={880}
      footer={null}
      className="question-modal"
      open={open}
      onCancel={onCancel}
    >
      <div className="question-modal-title">选择问诊</div>
      <div className="question-modal-content">
        <div className="question-modal-content-left">
          <div className="content-left-header">
            <Select
              style={{ width: 280 }}
              placeholder="选择分类"
              value={searchParams.classId}
              onChange={handleClassChange}
              allowClear
              options={classList.map(item => ({
                label: item.className,
                value: item.classId,
              }))}
            />
            <Search
              placeholder="输入名称"
              value={searchParams.name}
              onSearch={handleSearch}
              onChange={e =>
                setSearchParams(prev => ({ ...prev, name: e.target.value }))
              }
              style={{ width: 200 }}
            />
            <span className="reload-icon" onClick={handleRefresh}>
              <ReloadOutlined />
            </span>
          </div>
          <div className="content-left-list">
            <Spin spinning={loading} tip="加载中...">
              <Checkbox.Group
                style={{ width: '100%' }}
                value={selectedQuestionnaires}
                onChange={checkedValues =>
                  setSelectedQuestionnaires(checkedValues as string[])
                }
              >
                <Row>
                  {questionnaireList.length > 0 ? (
                    questionnaireList.map(item => (
                      <Col span={24} key={item.id}>
                        <Checkbox value={item.id}>{item.name}</Checkbox>
                      </Col>
                    ))
                  ) : (
                    <Col span={24} style={{ border: 'none' }}>
                      <Empty description="暂无数据" />
                    </Col>
                  )}
                </Row>
              </Checkbox.Group>
            </Spin>
          </div>
        </div>
        <div className="question-modal-content-right">
          <div className="content-right-header">
            已选择（{selectedQuestionnaires.length}）
          </div>
          <div className="content-right-list">
            {selectedQuestionnaires.length > 0 ? (
              selectedQuestionnaires.map(selectedId => {
                const selectedItem = questionnaireList.find(
                  item => item.id === selectedId
                );
                return selectedItem ? (
                  <div className="content-right-list-item" key={selectedId}>
                    <MinusCircleFilled
                      style={{
                        marginRight: 8,
                        fontSize: 16,
                        cursor: 'pointer',
                      }}
                      onClick={() =>
                        setSelectedQuestionnaires(prev =>
                          prev.filter(id => id !== selectedId)
                        )
                      }
                    />
                    <span>{selectedItem.name}</span>
                  </div>
                ) : null;
              })
            ) : (
              <div
                style={{ textAlign: 'center', padding: '20px', color: '#999' }}
              >
                暂无选择
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="question-modal-footer">
        <Button className="question-modal-footer-cancel" onClick={handleCancel}>
          取消
        </Button>
        <Button
          className="question-modal-footer-confirm"
          type="primary"
          onClick={handleConfirm}
        >
          确认
        </Button>
      </div>
    </Modal>
  );
};

export default QuestionModal;
