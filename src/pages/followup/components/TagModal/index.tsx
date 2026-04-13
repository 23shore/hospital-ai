/* eslint-disable react/react-in-jsx-scope */
import { Modal, message, Spin, Button, Checkbox, Empty } from 'antd';
import { useState, useEffect } from 'react';
import { queryTagListNew } from '../../../../services/followup';
import './index.less';

interface TagItem {
  tagId: string;
  tagName: string;
  relationId?: string | null;
}

interface TagGroup {
  typeId: string;
  typeName: string;
  sortOrder: number;
  tags: TagItem[];
}

interface TagModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm?: (selectedTags: TagItem[]) => void;
  selectedIds?: string[]; // 已选择的标签ID数组
}

const TagModal = (props: TagModalProps) => {
  const { open, onCancel, onConfirm, selectedIds = [] } = props;

  const [tagGroups, setTagGroups] = useState<TagGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTags, setSelectedTags] = useState<TagItem[]>([]);

  // 获取标签列表
  const fetchTagList = async () => {
    try {
      setLoading(true);
      const response = await queryTagListNew();
      if (response.resultCode === '0') {
        setTagGroups(response.resultObject || []);
      } else {
        message.error(response.resultMsg || '获取标签列表失败');
      }
    } catch (error) {
      message.error('获取标签列表失败');
      console.error('获取标签列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时获取标签列表，并设置默认选中项
  useEffect(() => {
    if (open) {
      fetchTagList();
      // 设置默认选中的标签
      if (selectedIds.length > 0) {
        // 这里需要等标签列表加载完成后设置，所以先清空
        setSelectedTags([]);
      }
    }
  }, [open, selectedIds]);

  // 当标签列表更新时，确保已选择的标签仍然保持选中状态
  useEffect(() => {
    if (tagGroups.length > 0 && selectedIds.length > 0) {
      // 从所有标签组中找到匹配的标签
      const matchedTags: TagItem[] = [];
      tagGroups.forEach(group => {
        group.tags.forEach(tag => {
          if (selectedIds.includes(tag.tagId)) {
            matchedTags.push(tag);
          }
        });
      });
      setSelectedTags(matchedTags);
    }
  }, [tagGroups, selectedIds]);

  // 处理标签选择
  const handleTagChange = (tag: TagItem, checked: boolean) => {
    if (checked) {
      setSelectedTags(prev => [...prev, tag]);
    } else {
      setSelectedTags(prev => prev.filter(item => item.tagId !== tag.tagId));
    }
  };

  // 确认选择
  const handleConfirm = () => {
    if (selectedTags.length === 0) {
      message.warning('请至少选择一个标签');
      return;
    }

    onConfirm?.(selectedTags);
    onCancel();
  };

  // 取消选择
  const handleCancel = () => {
    setSelectedTags([]);
    onCancel();
  };

  // 检查标签是否被选中
  const isTagSelected = (tag: TagItem) => {
    return selectedTags.some(item => item.tagId === tag.tagId);
  };

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      width={600}
      confirmLoading={loading}
      style={{ top: 40 }}
    >
      <div className="add-tag-modal-title">选择标签</div>
      <Spin spinning={loading} tip="加载中...">
        <div
          style={{
            minHeight: 300,
            maxHeight: 400,
            overflowY: 'auto',
            overflowX: 'hidden',
          }}
        >
          {tagGroups.length > 0 ? (
            <div>
              {tagGroups.map(group => (
                <div key={group.typeId} style={{ marginBottom: 20 }}>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 500,
                      color: '#1C1C1E',
                      marginBottom: 12,
                      padding: '8px 0',
                    }}
                  >
                    {group.typeName}
                  </div>
                  <div className="add-tag-modal-tags">
                    {group.tags.map(tag => (
                      <div className="add-tag-modal-tag" key={tag.tagId}>
                        <Checkbox
                          checked={isTagSelected(tag)}
                          onChange={e => handleTagChange(tag, e.target.checked)}
                        >
                          {tag.tagName}
                        </Checkbox>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !loading && <Empty description="暂无标签数据" />
          )}
        </div>

        <div className="add-tag-modal-footer">
          <Button
            type="default"
            className="add-tag-modal-footer-cancel"
            onClick={handleCancel}
          >
            取消
          </Button>
          <Button
            type="primary"
            className="add-tag-modal-footer-confirm"
            onClick={handleConfirm}
            disabled={selectedTags.length === 0}
          >
            确认
          </Button>
        </div>
      </Spin>
    </Modal>
  );
};

export default TagModal;
