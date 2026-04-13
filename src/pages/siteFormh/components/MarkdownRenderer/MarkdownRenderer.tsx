import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Spin, Alert } from 'antd';
// import 'highlight.js/styles/github.css';
import './MarkdownRenderer.less';

interface MarkdownRendererProps {
  filePath: string;
  className?: string;
  showToc?: boolean; // 是否显示目录
}

interface TocItem {
  id: string;
  title: string;
  level: number;
  children?: TocItem[];
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  filePath,
  className,
  showToc = false,
}) => {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [toc, setToc] = useState<TocItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);


  // 平滑滚动到锚点的处理函数
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      const offsetTop = targetElement.offsetTop - 80; // 偏移量100px，避免被固定元素遮挡

      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth',
      });

      // 更新URL hash
      window.history.pushState(null, "", href);
    }
  };
  // 统一的ID生成函数
  const generateHeadingId = (text: string): string => {
    return `heading-${text.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]/g, '-')}`;
  };

  // 生成目录
  const generateToc = (markdownContent: string): TocItem[] => {
    const lines = markdownContent.split('\n');
    const tocItems: TocItem[] = [];
    const stack: TocItem[] = [];
    let inCodeBlock = false;

    lines.forEach((line) => {
      // 检测代码块开始和结束（```）
      if (line.trim().startsWith('```')) {
        inCodeBlock = !inCodeBlock;
        return;
      }

      // 如果在代码块内，跳过处理
      if (inCodeBlock) {
        return;
      }

      // 检测缩进代码块（4个空格或1个tab开头）
      if (line.match(/^( {4}|\t)/)) {
        return;
      }

      // 检测标题（排除代码块中的#）
      const match = line.match(/^(#{1,6})\s+(.+)$/);
      if (match) {
        const level = match[1].length;
        const title = match[2].trim();
        const id = generateHeadingId(title); // 使用统一的ID生成函数

        const item: TocItem = {
          id,
          title,
          level,
          children: []
        };

        // 根据层级处理嵌套关系
        while (stack.length > 0 && stack[stack.length - 1].level >= level) {
          stack.pop();
        }

        if (stack.length === 0) {
          tocItems.push(item);
        } else {
          const parent = stack[stack.length - 1];
          if (!parent.children) parent.children = [];
          parent.children.push(item);
        }

        stack.push(item);
      }
    });

    return tocItems;
  };

  // 将目录项转换为Anchor组件的items格式
  const convertTocToAnchorItems = (tocItems: TocItem[]): any[] => {
    return tocItems.map(item => ({
      key: item.id,
      href: `#${item.id}`,
      title: item.title,
      children: item.children && item.children.length > 0
        ? convertTocToAnchorItems(item.children)
        : undefined
    }));
  };

  useEffect(() => {
    const loadMarkdown = async () => {
      try {
        setLoading(true);
        setError('');

        // 动态加载 Markdown 文件
        const response = await fetch(filePath);
        if (!response.ok) {
          throw new Error(`无法加载文件: ${response.statusText}`);
        }

        const text = await response.text();
        setContent(text);
        if (showToc) {
          setToc(generateToc(text));
        }
      } catch (err) {
        console.error('加载 Markdown 文件失败:', err);
        setError(err instanceof Error ? err.message : '加载失败');
      } finally {
        setLoading(false);
      }
    };

    if (filePath) {
      loadMarkdown();
    }
  }, [filePath, showToc]);

  if (loading) {
    return (
      <div className="markdown-loading">
        <Spin size="large" tip="加载文档中..." />
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="文档加载失败"
        description={error}
        type="error"
        showIcon
        style={{ margin: '20px 0' }}
      />
    );
  }

  return (
    <div className={`markdown-renderer ${className || ''} ${showToc ? 'with-toc' : ''}`} ref={containerRef}>
      <div className="markdown-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          components={{
            // 自定义删除线渲染 - 将删除线渲染为普通文本，产品侧说要保留两个~
            del({ children, ...props }) {
              return <span {...props}>~{children}~</span>;
            },
            // 自定义代码块渲染
            code({ inline, className, children, ...props }: any) {
              const match = /language-(\w+)/.exec(className || "");
              return !inline && match ? (
                <code className={`code-block language-${match[1]}`} {...props}>
                  {children}
                </code>
              ) : (
                <code className="inline-code" {...props}>
                  {children}
                </code>
              );
            },            // 自定义链接渲染
            a({ href, children, ...props }) {
              return (
                <a
                  href={href}
                  target={href?.startsWith('http') ? '_blank' : '_self'}
                  rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                  {...props}
                >
                  {children}
                </a>
              );
            },
            // 自定义表格渲染
            table({ children, ...props }) {
              return (
                <div className="table-wrapper">
                  <table {...props}>{children}</table>
                </div>
              );
            },
            // 自定义标题渲染
            h1({ children, ...props }) {
              const text = typeof children === 'string' ? children :
                React.Children.toArray(children).join('');
              const id = generateHeadingId(text); // 使用统一的ID生成函数
              return <h1 className="markdown-h1" id={id} {...props}>{children}</h1>;
            },
            h2({ children, ...props }) {
              const text = typeof children === 'string' ? children :
                React.Children.toArray(children).join('');
              const id = generateHeadingId(text); // 使用统一的ID生成函数
              return <h2 className="markdown-h2" id={id} {...props}>{children}</h2>;
            },
            h3({ children, ...props }) {
              const text = typeof children === 'string' ? children :
                React.Children.toArray(children).join('');
              const id = generateHeadingId(text); // 使用统一的ID生成函数
              return <h3 className="markdown-h3" id={id} {...props}>{children}</h3>;
            },
            // 自定义引用块渲染
            blockquote({ children, ...props }) {
              return <blockquote className="markdown-blockquote" {...props}>{children}</blockquote>;
            },
            // 自定义图片渲染 - 解决阿里云OSS跨域问题
            img({ src, alt, ...props }) {
              // 如果是阿里云OSS图片，可以通过代理或者添加特殊处理
              const isOSSImage = src?.includes('aliyuncs.com') || src?.includes('oss-cn-');
              const isProduction = process.env.NODE_ENV === 'production';

              // 只在生产环境对OSS图片应用跨域配置
              const imgProps = isOSSImage && isProduction ? {
                crossOrigin: "anonymous" as const,
                referrerPolicy: "no-referrer" as const,
              } : {};

              return (
                <img
                  src={src}
                  alt={alt}
                  onError={() => {
                    console.error('图片加载失败:', src);
                    if (isOSSImage) {
                      console.warn('阿里云OSS图片加载失败，可能是跨域问题');
                    }
                  }}
                  onLoad={() => {
                    console.log('图片加载成功:', src);
                  }}
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    ...props.style
                  }}
                  {...imgProps}
                  {...props}
                />
              );
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
      {showToc && toc.length > 0 && (
        <div className="markdown-toc">
          <div className='ul'>
            {convertTocToAnchorItems(toc).map(item => (
              <div className='li' key={item.key}>
                <a href={item.href} onClick={(e) => handleAnchorClick(e, item.href)}>{item.title}</a>
                {item.children && item.children.length > 0 && (
                  <div className='ul'>
                    {item.children.map((child: any) => (
                      <div className='li' key={child.key}>
                        <a href={child.href} onClick={(e) => handleAnchorClick(e, child.href)}>{child.title}</a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MarkdownRenderer;