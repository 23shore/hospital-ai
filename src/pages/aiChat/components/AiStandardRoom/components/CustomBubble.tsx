/* eslint-disable no-nested-ternary */
import { Bubble } from '@ant-design/x';
import UserAvatar from '@/components/UserAvatar';
import FilesRender from './FilesRender';
import userAvatar from '@/assets/image/AIChat/userAvatar.png';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Button, Space, message } from 'antd';
import { ReloadOutlined, FilePptTwoTone, CopyTwoTone, SecurityScanTwoTone } from '@ant-design/icons';
import React, { useEffect } from 'react';
import { getCopyableSuggestion } from '@/services/AIChat';
import './CustomBubble.less';

const CustomBubble = (props: any) => {
  const { item, model, themeImg, handleReload } = props;

  useEffect(() => {
    console.log(item);
  }, [item]);

  const onCopy = async (messageId: string) => {
    if (!messageId) {
      message.error('会话ID不存在，无法复制');
      return;
    }

    try {
      message.loading('正在生成建议...', 0);

      const response = await getCopyableSuggestion(messageId);

      if (response.resultCode === '0') {
        const copyText = response.resultObject || response.data || '';

        if (copyText) {
          // 使用现代浏览器的 Clipboard API
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(copyText);
            message.destroy();
            message.success('复制成功');
          } else {
            // 降级方案：使用传统的 document.execCommand
            const textArea = document.createElement('textarea');
            textArea.value = copyText;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();

            try {
              document.execCommand('copy');
              message.destroy();
              message.success('复制成功');
            } catch (err) {
              message.destroy();
              message.error('复制失败，请手动复制');
              console.error('复制失败:', err);
            } finally {
              document.body.removeChild(textArea);
            }
          }
        } else {
          message.destroy();
          message.error('未获取到可复制的内容');
        }
      } else {
        message.destroy();
        message.error(response.resultMsg || '获取建议失败');
      }
    } catch (error) {
      message.destroy();
      console.error('复制错误:', error);
      message.error('复制失败，请重试');
    }
  };

  const onDownload = async (messageId: string) => {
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
          // sessionId,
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
    <Bubble
      className={`custom-bubble ${item.type === 'answer' ? 'robot-bubble' : 'user-bubble'} ${model}`}
      loading={item.loading}
      avatar={item.type === 'answer' ? <UserAvatar src={themeImg.robotAvatar} /> : <UserAvatar src={userAvatar} />}
      placement={item.type === 'answer' ? 'start' : 'end'}
      header={
        <>
          {/* 文件 */}
          {item.type !== 'answer' && item.fileInfoVOList?.length > 0 && <FilesRender value={item.fileInfoVOList || []} />}
        </>
      }
      content={
        item.content && item.msgType !== 1 ? (
          <div className="markdown-body-wrap">
            <div className="markdown-body">
              <ReactMarkdown
                // 解析表格
                remarkPlugins={[remarkGfm]}
                // 解析代码块
                rehypePlugins={[rehypeRaw]}
                components={{
                  // 自定义删除线渲染 - 将删除线渲染为普通文本，产品侧说要保留两个~
                  del({ children, ...props }) {
                    return <span {...props}>~{children}~</span>;
                  },
                }}
              >
                {item.content}
              </ReactMarkdown>
            </div>
          </div>
        ) : null
      }
      footer={
        item.action === 'reload' ? (
          <Button type="link" size="small" icon={<ReloadOutlined />} className="reload-btn" onClick={() => handleReload(0)}>
            重新上传
          </Button>
        ) : item.msgType === 4 && item.done ? (
          item.llmType === 'medical' ? (
            <Space size={16}>
              <div className="reload-btn" onClick={() => handleReload(1, item.messageId)}>
                <FilePptTwoTone />
                <span>分析报告</span>
              </div>
              <div className="reload-btn" onClick={() => onCopy(item.messageId)}>
                <CopyTwoTone />
                <span>复制建议</span>
              </div>
              <div className="reload-btn" onClick={() => handleReload(3, item.messageId)}>
                <SecurityScanTwoTone />
                <span>查看标准</span>
              </div>
            </Space>
          ) : (
            <Space size={16}>
              <div className="reload-btn" onClick={() => onDownload(item.messageId)}>
                <FilePptTwoTone />
                <span>下载报告</span>
              </div>
              {/* <div className="reload-btn" onClick={() => onCopy()}>
                <CopyTwoTone />
                <span>重新审方</span>
              </div> */}
            </Space>
          )
        ) : null
      }
    />
  );
};

export default CustomBubble;
