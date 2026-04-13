// 首页
import React, { useState } from 'react';
import { Carousel } from 'antd';
import './index.less';

export default function Index({}: {}) {
  const OSS_URL = process.env.STATIC_URL;

  const [bannerList, setBannerList] = useState<
    {
      title: string;
      desc: string;
      src: string;
    }[]
  >([
    {
      title: '智领未来医疗：<br/>AI赋能全链条数智中医健康新生态',
      desc: '赋能全国各级中医机构，各级诊所以及康养机构，多维运用大数据、云计算、人工智能等技术，打造从预防、保健、诊断、治疗、到康复等中医健康管理体系，实现覆盖诊前、诊中、诊后全流程，线上线下一体化，智能化，全链条的数智中医药健康服务新格局。',
      src: `${OSS_URL}/banner_1.png`,
    },
    {
      title: '智慧中医药产研学一体化：<br/>科技赋能传统医学新生态',
      desc: '随着人工智能、大数据等技术的快速发展，中医药行业正迎来数字化转型的重大机遇。智慧中医药平台通过融合现代科技与传统医学，构建了覆盖产学研用全链条的创新体系，推动中医药标准化、精准化与智能化发展。',
      src: `${OSS_URL}/banner_2.png`,
    },
    {
      title: '智慧中医药学科建设：<br/>融合传统中医学与现代科技的创新实践',
      desc: '建设以中医药理论为基础，结合人工智能、大数据、物联网等现代技术，构建跨学科、多维度的人才培养与科研体系。通过搭建智能中医诊疗实验室、中医药大数据中心等平台，推动中医诊断标准化、中药研发数字化和健康管理智能化。',
      src: `${OSS_URL}/banner_3.png`,
    },
  ]);

  // 三个领域构建能力
  const [curIndex, setCurIndex] = useState<number>(0);

  // 实践课程及沙盘
  const [curIndex2, setCurIndex2] = useState<number>(0);

  // 功能亮点
  const [curIndex3, setCurIndex3] = useState<number>(1);

  return (
    <div className="home-wrap">
      <div className="banner-wrap">
        <Carousel autoplay>
          {bannerList.map((item, index) => {
            return (
              <div
                className="banner-item"
                key={index}
              >
                <div
                  className="banner-content"
                  style={{ backgroundImage: `url(${item.src})` }}
                >
                  <div className="main-center">
                    <div className="banner-content-text">
                      <div
                        className="banner-content-title"
                        dangerouslySetInnerHTML={{ __html: item.title }}
                      ></div>
                      <div className="banner-content-desc">{item.desc}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </Carousel>
      </div>

      {/* 三个领域构建能力 */}
      <div
        className="block-wrap-1"
        style={{ backgroundImage: `url(${OSS_URL}/bl_bg1.png)` }}
      >
        <div className="big-title">
          <span>三个领域构建能力</span>
        </div>
        <div className="sub-title">提供从预防保健、诊断、治疗到康复的全流程数智化服务</div>

        <div className="flex-center">
          <div className="left-menu-list">
            <div
              className={`left-menu-item ${curIndex === 0 ? 'active' : ''}`}
              onMouseEnter={() => setCurIndex(0)}
            >
              中医医疗机构
            </div>
            <div
              className={`left-menu-item ${curIndex === 1 ? 'active' : ''}`}
              onMouseEnter={() => setCurIndex(1)}
            >
              中医医护人员
            </div>
            <div
              className={`left-menu-item ${curIndex === 2 ? 'active' : ''}`}
              onMouseEnter={() => setCurIndex(2)}
            >
              居民/患者
            </div>
          </div>
          <div className="right-box-content">
            <img
              src={`${OSS_URL}/img_1.png`}
              className="right-img"
            />

            {curIndex === 0 && (
              <>
                <div className="right-box-content-item">
                  <div className="right-box-content-item-title">
                    <img
                      src={`${OSS_URL}/gou-icon.png`}
                      className="gou-icon"
                    />
                    中医传承
                  </div>
                  <div className="right-box-content-item-desc">
                    <div>名老中医诊疗经验数字化保存效率提高90%(对比传统纸质记录)</div>
                    <div>古籍数据解析速度提升20倍(AI自动标注关键信息)</div>
                    <div>循证方案生成时间1周缩短至1小时</div>
                  </div>
                </div>

                <div className="fg-line"></div>

                <div className="right-box-content-item">
                  <div className="right-box-content-item-title">
                    <img
                      src={`${OSS_URL}/gou-icon.png`}
                      className="gou-icon"
                    />
                    辅助诊疗
                  </div>
                  <div className="right-box-content-item-desc">
                    <div>AI辅助辨证论治准确率达92%(对比年轻医师独立辨证论治的78%)</div>
                    <div>经方方案个性化匹配度提升40%</div>
                  </div>
                </div>
              </>
            )}

            {curIndex === 1 && (
              <>
                <div className="right-box-content-item">
                  <div className="right-box-content-item-title">
                    <img
                      src={`${OSS_URL}/gou-icon.png`}
                      className="gou-icon"
                    />
                    便捷就医
                  </div>
                  <div className="right-box-content-item-desc">
                    <div>在线预约挂号时间缩短至30秒(传统窗口排队平均15分钟)</div>
                    <div>复诊患者线上问诊效率提升60%，平均问诊时间降至5分钟</div>
                  </div>
                </div>

                <div className="fg-line"></div>

                <div className="right-box-content-item">
                  <div className="right-box-content-item-title">
                    <img
                      src={`${OSS_URL}/gou-icon.png`}
                      className="gou-icon"
                    />
                    全程管理
                  </div>
                  <div className="right-box-content-item-desc">
                    <div>慢病患者随访率提升50%以上，康复计划依从性提高50%</div>
                  </div>
                </div>
              </>
            )}

            {curIndex === 2 && (
              <>
                <div className="right-box-content-item">
                  <div className="right-box-content-item-title">
                    <img
                      src={`${OSS_URL}/gou-icon.png`}
                      className="gou-icon"
                    />
                    智能提效
                  </div>
                  <div className="right-box-content-item-desc">
                    <div>AI开方速度提升至秒级·病历书写时间减少70%(语音转写+智能结构化)</div>
                    <div>电子处方审核时间缩短至秒级</div>
                  </div>
                </div>

                <div className="fg-line"></div>

                <div className="right-box-content-item">
                  <div className="right-box-content-item-title">
                    <img
                      src={`${OSS_URL}/gou-icon.png`}
                      className="gou-icon"
                    />
                    学术成长
                  </div>
                  <div className="right-box-content-item-desc">
                    <div>基层医师诊断方案匹配名医经验的匹配度达88%</div>
                    <div>提供专病数据库建设新渠道</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 实践课程及沙盘 */}
      <div className="block-wrap-2">
        <div className="big-title">
          <span>实践课程及沙盘</span>
        </div>
        <div className="box-content">
          <div className="left-wrap">
            <div className="progress-bar">
              <div
                className={`active-bar ${curIndex2 === 0 ? 'a0' : 'a1'}`}
              ></div>
            </div>
            <div className="left-text-wrap">
              <div
                className="left-text-item"
                onMouseEnter={() => setCurIndex2(0)}
              >
                <div className={`title ${curIndex2 === 0 ? 'active' : ''}`}>课程教材</div>
                {curIndex2 === 0 && (
                  <div className="text">
                    基于最新平台建设实践和理论编制课程教材，讲解互联网医院与中医药智慧服务的融合创新，涵盖需求分析、产品设计、开发实现到部署运营全流程。通过真实案例解析，培养学生符合智慧医疗时代的复合型开发能力，助力中医药数字化转型。
                  </div>
                )}
              </div>

              <div
                className="left-text-item"
                onMouseEnter={() => setCurIndex2(1)}
              >
                <div className={`title ${curIndex2 === 1 ? 'active' : ''}`}>实践沙盘</div>
                {curIndex2 === 1 && (
                  <div className="text">
                    高度还原真实医疗场景，完整复现互联网医院从产品设计、研发、调试到发布全流程虚拟开发环境。通过沉浸式交互实践，帮助学生掌握中医药智慧服务系统开发核心技能，培养医工融合的复合型技术能力，助力智慧医疗人才培养。
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="right-img-wrap">
            {curIndex2 === 0 && (
              <img
                src={`${OSS_URL}/book.png`}
                className="right-img-1"
              />
            )}
            {curIndex2 === 1 && (
              <img
                src={`${OSS_URL}/sp.png`}
                className="right-img-2"
              />
            )}
          </div>
        </div>
      </div>

      {/* 平台特色 */}
      <div className="block-wrap-3">
        <div className="big-title">
          <span>平台特色</span>
        </div>
        <div className="box-wrap">
          <div className="box-item">
            <img
              src={`${OSS_URL}/img_2.png`}
              className="img"
            />
            <div className="box-title">开源共享</div>
            <div className="box-text">
              开源版系统可提供源代码，智享版/SAAS聚合版支持本地化或者私有化部署，支持对接第三方平台。
            </div>
          </div>
          <div className="box-item">
            <img
              src={`${OSS_URL}/img_3.png`}
              className="img"
            />
            <div className="box-title">智能智医</div>
            <div className="box-text">
            国内首创“灵山中医”和“素山中医”中医药“大引擎”大模型，融合系统实现诊前/诊中/诊后全流程智能化。
            </div>
          </div>

          <div className="box-item">
            <img
              src={`${OSS_URL}/img_4.png`}
              className="img"
            />
            <div className="box-title">专业专精</div>
            <div className="box-text">
              南京中医药大学省级人工智能学院和国家规划布局重点软件企业浩鲸云计算科技股份有限公司强强联合，匠心出品。
            </div>
          </div>
          <div className="box-item">
            <img
              src={`${OSS_URL}/img_5.png`}
              className="img"
            />
            <div className="box-title">安全安心</div>
            <div className="box-text">
              系统符合行业标准，通过国家三级等保认证，信息安全无忧，支持信创，适配主流国产CPU/操作系统。
            </div>
          </div>
        </div>
      </div>

      {/* 功能亮点 */}
      <div className="block-wrap-4">
        <div className="big-title">
          <span>功能亮点</span>
        </div>
        <div className="tabs">
          <div
            className={`tab-item ${curIndex3 === 0 ? 'active' : ''}`}
            onMouseEnter={() => setCurIndex3(0)}
          >
            <img
              src={`${OSS_URL}/icon_1.png`}
              className="icon"
            />
            <div className="text">中医智库</div>
          </div>
          <div
            className={`tab-item ${curIndex3 === 1 ? 'active' : ''}`}
            onMouseEnter={() => setCurIndex3(1)}
          >
            <img
              src={`${OSS_URL}/icon_2.png`}
              className="icon"
            />
            <div className="text">智能开方</div>
          </div>
          <div
            className={`tab-item ${curIndex3 === 2 ? 'active' : ''}`}
            onMouseEnter={() => setCurIndex3(2)}
          >
            <img
              src={`${OSS_URL}/icon_3.png`}
              className="icon"
            />
            <div className="text">治未病</div>
          </div>
        </div>

        {curIndex3 === 0 && (
          <div className="text-content">
            <div className="text">
              整合疾病百科、中国药典、中华本草、中药配伍、方剂大全、中医证候、中医法治、中医疾病、中医穴位等知识库，
              构建中医多维知识图谱，供医生速查穴位配伍、方剂组成等核心内容，传承岐黄精髓，赋能现代中医。
            </div>
            <img
              src={`${OSS_URL}/b-img_1.png`}
              className="box-img"
            />
          </div>
        )}

        {curIndex3 === 1 && (
          <div className="text-content">
            <div className="text">
              融汇经典方剂与名家医案精髓，打造中医辩证论治的智能辅助开方平台，实现辩证论治、直接选方、协定选方、
              手动选方四种模式智能生成中医处方、西医处方和食疗处方。
            </div>
            <img
              src={`${OSS_URL}/b-img_2.png`}
              className="box-img"
            />
          </div>
        )}

        {curIndex3 === 2 && (
          <div className="text-content">
            <div className="text">
              融汇《中医基础理论》、《中药学》、《中医内科学》、《方剂学》、《针灸学》、《针灸治疗》等经典教材及古籍数据，结合成分-靶标-基因数据库，铸就“素山”中医药大模型，
              并衍生茶饮/药膳模型、中药模型、方剂模型三大智能模块。依托中医药大模型，融合个人健康数据，
              实现体质辨识，打造专属健康孪生的“我”，定制“未病先防”的个性化康养方案，以科技赋能传统中医，
              助力用户未病先防，智慧养生。
            </div>
            <img
              src={`${OSS_URL}/b-img_3.png`}
              className="box-img"
            />
          </div>
        )}
      </div>

      {/* 技术优势 */}
      <div
        className="block-wrap-5"
        style={{ backgroundImage: `url(${OSS_URL}/bg.png)` }}
      >
        <div className="big-title">
          <span>技术优势</span>
        </div>

        <div className="box-wrap">
          <div className="box-item">
            <img
              src={`${OSS_URL}/icon_s1.png`}
              className="icon_s"
            />
            <div className="box-item-title">全周期AI中医药产品体系</div>
            <div className="box-item-text">
              提供中医药场景AI应用一体化解决方案，实现患者诊疗、医院就诊、药事服务的线上线下、院内院外的全周期管理。
            </div>
          </div>
          <div className="box-item">
            <img
              src={`${OSS_URL}/icon_s2.png`}
              className="icon_s"
            />
            <div className="box-item-title">中医药知识图谱</div>
            <div className="box-item-text">
              基于中医药文献、指南与临床经验，构建疾病、症状、体征、检查检验与药品等数十类实体，超过数百类实体关系的千万级中医药知识图谱。
            </div>
          </div>
          <div className="box-item">
            <img
              src={`${OSS_URL}/icon_s3.png`}
              className="icon_s"
            />
            <div className="box-item-title">中医药推理决策引擎</div>
            <div className="box-item-text">
              基于中医药知识图谱，融入名老中医临床经验，构建科室预测、检查检验推荐、方剂推荐及疾病预测等多种统计模型，支撑不同业务场景。
            </div>
          </div>
          <div
            className="box-item"
          >
            <img
              src={`${OSS_URL}/icon_s4.png`}
              className="icon_s"
            />
            <div className="box-item-title">拟人化中医药对话机器人</div>
            <div className="box-item-text">
              融合中医药知识图谱与大规模预训练模型，持续优化模拟名老中医思维的智能对话技术，国内率先取得中医药口语化对话机器人的技术革新。
            </div>
          </div>
          <div
            className="box-item"
          >
            <img
              src={`${OSS_URL}/icon_s5.png`}
              className="icon_s"
            />
            <div className="box-item-title">专业的技术支持团队</div>
            <div className="box-item-text">
              兼具资深中医药与卓越AI团队，依托南京中医药大学，研发团队占比超50%，中医药团队占比超20%。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
