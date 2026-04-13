import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Input, message } from 'antd';

import '@/pages/aiChat/markdown.less';
import 'github-markdown-css/github-markdown-light.css';

const StreamingFormDemo = () => {
  const [streamedContent, setStreamedContent] = useState('');

  // 分割内容：将可以渲染的部分和需要缓冲的部分分开
  // const splitContent = (content: string) => {
  //   let renderablePart = '';
  //   let bufferPart = '';

  //   // 找到最后一个完整标签的位置
  //   let lastCompleteTagEnd = -1;

  //   for (let i = 0; i < content.length; i += 1) {
  //     if (content[i] === '>') {
  //       lastCompleteTagEnd = i;
  //     } else if (content[i] === '<' && lastCompleteTagEnd < i) {
  //       // 遇到新的开始标签，检查是否完整
  //       const restContent = content.substring(i);
  //       const nextCloseTag = restContent.indexOf('>');
  //       if (nextCloseTag === -1) {
  //         // 标签不完整，从这里开始需要缓冲
  //         renderablePart = content.substring(0, i);
  //         bufferPart = content.substring(i);
  //         break;
  //       }
  //     }
  //   }

  //   // 如果没有不完整的标签，全部内容都可以渲染
  //   if (bufferPart === '') {
  //     renderablePart = content;
  //   }

  //   return { renderablePart, bufferPart };
  // };

  // 模拟真实的大模型流式输出（可能会在任意位置切断）
  useEffect(() => {
    // const realWorldChunks = [
    //   '# demo1：',
    //   '<',
    //   'tab',
    //   'group',
    //   '>',
    //   '<',
    //   'tab',
    //   'button',
    //   '>',
    //   '头',
    //   '疼',
    //   '</',
    //   'tabbutton',
    //   '>',
    //   '<',
    //   'tabbut',
    //   'ton>发烧</tabbutton>',
    //   '<tabbutton>咳嗽</tabbutton></tabgroup>',
    //   '**<button style="color: blue;border: 1px solid blue;',
    //   'padding: 4px 10px;border-radius: 5px;">蓝色加粗</button>**',
    //   '**<span style="color: orange;">橙色加粗</span>**',
    //   '**<span style="color: pink;">粉色加粗<span sty',
    //   'le="color: pink;">子-粉色加粗-子</span></span>**',
    //   '#### **病历质控分析结果**',
    //   '<br/>',
    //   '<br/>',
    //   '已完成对《门诊病历_张三_20231121》.pdf的质控分析，',
    //   '共发现 <span style="color:red">3</span> ',
    //   '处严重问题、<span style="color:blue">2</span> ',
    //   '处一般问题和 <span style="color:orange">1</span> 处轻微问题。',
    //   '<br/>',
    //   '<strong><button style="color: red; backgro',
    //   'und-color:#f5e4e6;padding: 1px 10px; border-r',
    //   'adius: 5px;">严重</button><str',
    //   'ong>&nbsp;&nbsp;主诉描述不完整',
    //   '<br/>',
    //   '<span style="color:g',
    //   'ray">病历中主诉为“咳嗽咳痰3天”，未',
    //   '描述症状性质、程度、伴随症',
    //   '状及诊疗经过，不符合《病历书写基',
    //   '本规范》第三章要求。</span>',
    //   '<br/>',
    //   '原文：主诉：咳',
    //   '嗽咳痰3天。',
    //   '<br',
    //   '/>',
    //   '建议：<span s',
    //   'tyle="color:#93aae7">',
    //   '咳嗽咳痰',
    //   '3天，为阵发性干咳，夜间明显，伴胸闷、低热（体温最高37.8℃），自行服用“感冒药”效果不佳。',
    //   '</span>',
    //   '<br/>',
    //   '<stro',
    //   'ng><button style="color: blue; background-color:#e1e8f7;padding: 1px 10px; border-radius: 5px;">一般</bu',
    //   'tton><strong>&nbsp;&nbsp;体格检查不规范',
    //   '<br/>',
    //   '<span style="color:gray">',
    //   '肺部检查仅描述“双肺呼吸音粗”，未记录是否闻及干',
    //   '湿性啰音等具体阳性体征，不符合《病历书写基本规范》第五张要求。',
    //   '</span>',
    //   '<br/><br/>',
    //   '###建议：',
    //   '<span style="color:#97ace7">',
    //   '双肺呼吸音粗，右下肺',
    //   '可闻及湿性啰音，未闻及干性啰音及胸膜摩擦音。',
    //   '</span>',
    // ];

    // let i = 0;
    // let currentBuffer = '';

    // const timer = setInterval(() => {
    //   if (i < realWorldChunks.length) {
    //     const chunkItem = realWorldChunks[i] || '';
    //     currentBuffer += chunkItem;

    //     // 使用新的分割策略
    //     const { renderablePart, bufferPart } = splitContent(currentBuffer);
    //     console.log('renderablePart', renderablePart);
    //     console.log('bufferPart', bufferPart);
    //     if (renderablePart) {
    //       // 有可以渲染的内容，立即渲染
    //       setStreamedContent(prev => prev + renderablePart);
    //       currentBuffer = bufferPart;
    //     }

    //     i += 1;
    //   } else {
    //     // 处理最后的缓冲内容
    //     if (currentBuffer) {
    //       setStreamedContent(prev => prev + currentBuffer);
    //     }
    //     clearInterval(timer);
    //   }
    // }, 300); // 更快的模拟真实流式体验

    // return () => clearInterval(timer);
  }, []); // 移除 buffer 依赖

  const handleTabChange = (children: string) => {
    console.log(`props-按钮的名称: ${children}`);
    message.success(`您选择的是: ${children}`);
  };

  const components = {
    tabgroup: (props: any) => {
      // 如果没有 children，直接返回 null
      if (!props.children) {
        return null;
      }
      return (
        <div
          className="tab-group"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            marginLeft: '10px',
          }}
        >
          {props.children}
        </div>
      );
    },
    tabbutton: (props: any) => {
      return (
        <button
          type="button"
          onClick={() => handleTabChange(props.children)}
          style={{
            display: 'block',
            padding: '8px 16px',
            border: '1px solid #d9d9d9',
            margin: '4px 0px',
            borderRadius: '6px',
            background: '#fff',
            color: '#000',
            cursor: 'pointer',
            fontSize: '14px',
            transition: 'all 0.2s ease',
            width: '120px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#f5f5f5';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#fff';
          }}
        >
          {props.children}
        </button>
      );
    },
  };

  return (
    <div className="ai-test-container">
      <a style={{ padding: '30px 0px 0 30px' }} href="https://www.markdown.cn/docs/tutorial-basics/basic-syntax" target="_blank" rel="noreferrer">
        Markdown对照表：https://www.markdown.cn/docs/tutorial-basics/basic-syntax
      </a>
      <div style={{ display: 'flex', gap: '30px' }}>
        <div
          style={{
            padding: '30px 0px 0 30px',
            width: '46%',
          }}
        >
          <h4>请输入Markdown内容</h4>
          <br />
          <Input.TextArea
            style={{
              width: '100%',
              minHeight: '600px',
              height: '90%',
              backgroundColor: '#fafafa',
            }}
            value={streamedContent}
            onChange={e => setStreamedContent(e.target.value)}
          />
        </div>
        <div style={{ margin: '30px 30px 0 30px', flex: '1 1 60%' }}>
          <h4>Markdown渲染结果</h4>
          <br />
          <div className="markdown-body" style={{ padding: '10px', fontSize: 16, borderRadius: '8px', backgroundColor: '#eee', minHeight: '600px' }}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={components}
            >
              {streamedContent}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamingFormDemo;
