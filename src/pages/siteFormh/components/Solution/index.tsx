// 方案能力
import React, { useState } from 'react';
import './index.less';

export default function Index({}: {}) {
  const OSS_URL = process.env.STATIC_URL;

  return (
    <div className="solution-wrap">
      <div className="banner-wrap">
        <div className="banner-item">
          <div
            className="banner-content"
            style={{ backgroundImage: `url(${OSS_URL}/banner_4.png)` }}
          >
            <div className="main-center">
              <div className="banner-content-text">
                <div className="banner-content-title">全流程数字化赋能中医药健康服务</div>
                <div className="banner-content-desc">
                  依托数智化手段，打造中医药垂直领域大模型，提供预约挂号、智能问诊、支付结算、慢病随访等十大核心模块，80余项功能，显善提升就医效率，全面覆盖中医诊前、诊中、诊后等全流程的中医药健康服务。
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 系统架构图 */}
      <div className="block-wrap-1">
        <div className="big-title">
          <span>系统架构图</span>
        </div>
        <div className="main-center">
          <img
            src={`${OSS_URL}/sImg_1.png`}
            className="img"
          />
        </div>
      </div>

      {/* 模型架构 */}
      <div className="block-wrap-2">
        <div className="big-title">
          <span>模型架构</span>
        </div>
        <div className="main-center">
          <img
            src={`${OSS_URL}/sImg_2.png`}
            className="img"
          />
        </div>
      </div>

      {/* 产品介绍 */}
      <div className="block-wrap-3">
        <div className="big-title">
          <span>产品介绍</span>
        </div>
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="side-text-title">
                智能中医语言中枢——
                <br />
                新一代中医药自然语言处理引擎
              </div>
              <div className="side-text-desc">
                基于中医药大模型的自然语言理解与交互系统，通过深度语义分析与多轮上下文建模，实现对复杂中医药语言的精准解析与生成。该系统可智能处理医患对话、自动生成结构化病历，中医病历质控，中医开方，并提供循证中医知识问答，显著提升医疗服务的效率与准确性。
              </div>
            </div>
            <img
              src={`${OSS_URL}/sImg_3.png`}
              className="img"
            />
          </div>
        </div>
      </div>

      <div className="block-wrap-4">
        <div className="main-center">
          <div className="flex-box">
            <img
              src={`${OSS_URL}/sImg_4.png`}
              className="img"
            />
            <div className="side-text">
              <div className="side-text-title">
                “智能经方传承平台:
                <br />
                融合百万知识库与AI辅助决策的中医方
                <br />
                证学习系统”
              </div>
              <div className="side-text-desc">
                掌握经方是集中医方剂学习，案例分析，模拟训练中医开方，经方百万知识库为一体,以方便中医方剂学习、中医相关知识查询，了解学习名医名家开方思路，提高医生开方质量的平台。
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="block-wrap-5">
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="side-text-title">
                “全流程智能诊疗系统:
                <br />
                赋能医生提效，优化患者体验”
              </div>
              <div className="side-text-desc">
                智能技术深度融入中医诊疗全流程，从诊前预约、诊中辅助决策到诊后随访管理，全面赋能医生、服务患者、助力管理，实现医疗服务的高效化、精准化与人性化。
              </div>
            </div>
            <img
              src={`${OSS_URL}/sImg_5.png`}
              className="img"
            />
          </div>
        </div>
      </div>

      {/* 解决方案 */}
      <div className="block-wrap-6">
        <div className="big-title">
          <span>解决方案</span>
        </div>
      </div>
      <div className="block-wrap-7">
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="side-text-title">图文咨询</div>
              <div className="side-text-desc">
                基于“灵山中医”大模型技术，可实现精准识别文本、图像、语音、视频中的视觉，依托专业医疗团队，提供全天候图文咨询服务。患者可随时在线提交问诊需求并上传相关病历资料，由执业医师提供专业的病情诊断、用药指导和康复建议，打造便捷可靠的线上诊疗新体验。
              </div>
            </div>
            <img
              src={`${OSS_URL}/sImg_7.png`}
              className="img"
            />
          </div>
        </div>
      </div>

      <div className="block-wrap-8">
        <div className="main-center">
          <div className="flex-box">
            <img
              src={`${OSS_URL}/sImg_8.png`}
              className="img"
            />
            <div className="side-text">
              <div className="side-text-title">云诊室</div>
              <div className="side-text-desc">
                以患者为中心，打造寻医导诊、排队候诊报告查询、在线缴费、健康档案管理、消息推送等全流程线上就医平台，支持APP/微信/网页等多端接入，无缝对接医院现有系统，让患者就医少跑腿、更省心。
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="block-wrap-9">
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="side-text-title">极速咨询</div>
              <div className="side-text-desc">
                提供分钟级响应的线上极速咨询服务，患者通过视频连线即可向专业医生进行快速咨询。同时，支持购买咨询套餐，咨询次数可跨科室和医生共享，真正让优质医疗资源触手可及。
              </div>
            </div>
            <img
              src={`${OSS_URL}/sImg_9.png`}
              className="img"
            />
          </div>
        </div>
      </div>

      <div className="block-wrap-10">
        <div className="main-center">
          <div className="flex-box">
            <img
              src={`${OSS_URL}/sImg_10.png`}
              className="img"
            />
            <div className="side-text">
              <div className="side-text-title">健康助手</div>
              <div className="side-text-desc">
                依托国内首个中医药垂直大模型“灵山中医”与“素山中药”，打造专业智能的健康助手，可实时推送用药提醒、复诊通知等个性化待办事项，提供精准的中医药知识问答与健康指导，让中医药服务更智能、更贴心。
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="block-wrap-11">
        <div className="main-center">
          <div className="flex-box">
            <div className="side-text">
              <div className="side-text-title">慢病管理</div>
              <div className="side-text-desc">
                基于“灵山中医”与“素山中药”大模型技术，可实现精准构建个性化随访方案，实时跟踪随访进度，分析随访数据，以数字化手段延伸服务链条，真正让医患协同高效互动，数据实时追踪分析，提升随访规范性与管理效率，破解慢病管理“最后一公里”难题。
              </div>
            </div>
            <img
              src={`${OSS_URL}/sImg_11.png`}
              className="img"
            />
          </div>
        </div>
      </div>
      <div className="block-wrap-12">
        <div className="main-center">
          <div className="flex-box">
            <img
              src={`${OSS_URL}/sImg_12.png`}
              className="img"
            />
            <div className="side-text">
              <div className="side-text-title">智能预分（问）诊</div>
              <div className="side-text-desc">
                基于“灵山中医”大模型技术，可实现精准智能导医分诊引导式的智能问询病患信息，帮助患者准确描述自身情况，自动生成规范病例，智能进行症状判断，并进行科室推荐和民中医推荐，有效解决中医信息不对称问题，节约医患沟通时间，节省书写病历时间，进一步降低患者就医成本。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
