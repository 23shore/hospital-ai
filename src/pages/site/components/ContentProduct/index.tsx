// 宣传门户-头
import React, { useEffect, useRef, useState } from 'react';
import { Carousel } from 'antd';
import './index.less';
import banner1 from '@/assets/image/site/product/banner1.png';
import banner2 from '@/assets/image/site/product/banner2.png';
import mp4 from '@/assets/image/site/product/mp4.mp4';
import classImg from '@/assets/image/site/product/class.png';
import content3Img from '@/assets/image/site/product/content_3_img.png';
import icon from '@/assets/image/site/product/icon.png';
import bg6User from '@/assets/image/site/product/bg6_user.png';
import serviceZnkf from '@/assets/image/site/product/service_znkf.png';
import serviceZwb from '@/assets/image/site/product/service_zwb.png';
import serviceZyzk from '@/assets/image/site/product/service_zyzk.png';
import cj0 from '@/assets/image/site/product/cj_0.png';
import cj1 from '@/assets/image/site/product/cj_1.png';
import cj2 from '@/assets/image/site/product/cj_2.png';
import cj3 from '@/assets/image/site/product/cj_3.png';
import cj4 from '@/assets/image/site/product/cj_4.png';
import cj5 from '@/assets/image/site/product/cj_5.png';

export default function Index() {
  const tabServiceTimer = useRef<any>();
  // 特色服务tab
  const [activeTabService, setActiveTabService] = useState<number>(0);

  // 应用场景tab
  const tabSceneTimer = useRef<any>();
  const [activeTabScene, setActiveTabScene] = useState<number>(0);
  const [sceneData] = useState<{ title: string; desc: string; src: string }[]>([
    {
      title: '智能预分（问）诊',
      desc: '无需四处询问或者网上查询，智能导医分诊引导式的智能问询病患信息，帮助患者准确描述自身情况，自动生成规范病例，智能进行症状判断，并进行科室推荐和医生推荐，有效解决医学信息不对称问题，节约医患沟通时间，节省书写病历时间，进一步降低患者就医成本。',
      src: cj0,
    },
    {
      title: '云诊室',
      desc: '以患者为中心，打造寻医导诊、排队候诊、报告查询、在线缴费、健康档案管理、消息推送等全流程线上就医平台，支持APP/微信/网页等多端接入，无缝对接医院现有系统，让患者就医少跑腿、更省心。',
      src: cj1,
    },
    {
      title: '图文咨询',
      desc: '依托专业医疗团队，提供全天候图文咨询服务。患者可随时在线提交问诊需求并上传相关病历资料，由执业医师提供专业的病情诊断、用药指导和康复建议，打造便捷可靠的线上诊疗新体验。',
      src: cj2,
    },
    {
      title: '极速咨询',
      desc: '提供分钟级响应的线上极速咨询服务，患者通过视频连线即可向专业医生进行快速咨询。同时，支持购买咨询套餐，咨询次数可跨科室和医生共享，真正让优质医疗资源触手可及。',
      src: cj3,
    },
    {
      title: '慢病随访',
      desc: '基于AI构建个性化随访方案，实时跟踪随访进度，分析随访数据，以数字化手段延伸服务链条，真正让医患协同高效互动，数据实时追踪分析，提升随访规范性与管理效率，破解慢病管理"最后一公里"难题。',
      src: cj4,
    },
    {
      title: '健康助手',
      desc: '依托国内首个中医药垂直大模型“灵山中医”与“素山中药”，打造专业智能的健康助手，可实时推送用药提醒、复诊通知等个性化待办事项，提供精准的中医药知识问答与健康指导，让中医药服务更智能、更贴心。',
      src: cj5,
    },
  ]);

  // 实践课程及沙盘
  const tabClassTimer = useRef<any>();
  const [tabClass, setTabClass] = useState<number>(0);

  useEffect(() => {
    setServiceTimer();
    setSceneTimer();
    setClassTimer();

    return () => {
      if (tabServiceTimer.current) {
        window.clearInterval(tabServiceTimer.current);
      }
      if (tabSceneTimer.current) {
        window.clearInterval(tabSceneTimer.current);
      }
      if (tabClassTimer.current) {
        window.clearInterval(tabClassTimer.current);
      }
    };
  }, []);

  const setServiceTimer = () => {
    if (tabServiceTimer.current) {
      window.clearInterval(tabServiceTimer.current);
    }
    tabServiceTimer.current = setInterval(() => {
      setActiveTabService((prev) => (prev + 1) % 3);
    }, 3000);
  };

  const setSceneTimer = () => {
    if (tabSceneTimer.current) {
      window.clearInterval(tabSceneTimer.current);
    }
    tabSceneTimer.current = setInterval(() => {
      setActiveTabScene((prev) => (prev + 1) % 6);
    }, 3000);
  };
  const setClassTimer = () => {
    if (tabClassTimer.current) {
      window.clearInterval(tabClassTimer.current);
    }
    tabClassTimer.current = setInterval(() => {
      setTabClass((prev) => (prev + 1) % 2);
    }, 3000);
  };

  return (
    <div className="contentProductWrap">
      <div className="firstParty">
        <Carousel autoplay>
          <div className="carouselItem">
            <img
              alt=""
              src={banner1}
            />
            <div className="foot">
              <span>AI焕活千年医典，科技护航健康中国</span>
            </div>
          </div>
          <div className="carouselItem">
            <img
              alt=""
              src={banner2}
            />
            <div className="foot">
              <span>浩鲸科技 x 南中医</span>
            </div>
          </div>
        </Carousel>
      </div>

      <div className="secondParty">
        <div className="title">平台简介</div>
        <div className="content">
          <video
            src={mp4}
            width="320"
            height="240"
            controls
            autoPlay
          >
            <track
              kind="captions"
              srcLang="zh"
              src={mp4}
            />
          </video>
          <div className="texts">
            <div>
              中医药智慧服务平台是紧扣国家战略需要和产业发展需求，瞄准”人工智能＋中医药“发展前沿，
              由南京中医药大学和浩鲸云计算科技股份有限公司共同研发出品的中医药领域一体化智慧服务开源平台。
              该平台基于权威中医知识库，打造中医药垂直领域大模型，全面覆盖中医诊疗、药物研发及健康管理等全场景，
              全面驱动中医药智慧服务平台面向医院/基层医疗机构/康养机构、医师/护士/药师、居民/患者，提供从预防、
              保健、诊断、治疗到康复的全流程数智化服务。
            </div>
            <div>
              面向不同机构和需求，中医药智慧服务平台提供开源版、智享版、SAAS聚合版三种产品形态，方便用户随需选择。
              其中，开源版系统可提供源码，智享版/SAAS聚合版支持本地化/私有化部署，对接第三方平台，适配信创国产。
            </div>
          </div>
        </div>
      </div>
      <div className="thirdParty">
        <div className="title">产品优势</div>
        <div className="content">
          <div className="list">
            <div className="item">
              <div className="tit">
                <img
                  alt=""
                  src={icon}
                />
                开源开放
              </div>
              <div className="desc">
                开源版系统可提供源代码，智享版/SAAS聚合版支持本地化或者私有化部署，支持对接第三方平台。
              </div>
            </div>
            <div className="item">
              <div className="tit">
                <img
                  alt=""
                  src={icon}
                />
                智能智医
              </div>
              <div className="desc">
                国内首创中医药“双引擎”大模型“灵山中医”和“素山中药”，并融合系统实现诊前/中/后全流程智能化。
              </div>
            </div>
            <div className="item">
              <div className="tit">
                <img
                  alt=""
                  src={icon}
                />
                专业专精
              </div>
              <div className="desc">
                中医药顶尖学府之一“南京中医药大学”和国家规划布局重点软件企业“浩鲸科技”强强联合，匠心出品。
              </div>
            </div>
            <div className="item">
              <div className="tit">
                <img
                  alt=""
                  src={icon}
                />
                安全安心
              </div>
              <div className="desc">
                系统符合行业标准，通过国家三级等保认证，信息安全无忧，并支持信创，适配主流国产CPU/操作系统。
              </div>
            </div>
          </div>
          <img
            alt=""
            className="img"
            src={content3Img}
          />
        </div>
      </div>
      <div className="fourthParty">
        <div className="title">建设意义</div>
        <div className="content">
          <div className="item">
            <div className="sTitle sBg0">患者/居民</div>
            <div className="texts">
              <div className="tit">便捷就医</div>
              <div className="desc">
                <div>在线预约挂号时间缩短至30秒（传统窗口排队平均15分钟）； </div>
                <div>复诊患者线上问诊效率提升60%，平均问诊时间降至5分钟。</div>
              </div>
              <div className="tit">全程管理</div>
              <div className="desc last">
                <div>慢病患者随访率提升50%以上；</div>
                <div>康复计划依从性提高50%。</div>
              </div>
            </div>
          </div>
          <div className="item">
            <div className="sTitle sBg1">医生/护士/药师</div>
            <div className="texts">
              <div className="tit">智能提效</div>
              <div className="desc">
                <div>AI开方速度提升至秒级；</div>
                <div>病历书写时间减少70%（语音转写+智能结构化）；</div>
                <div>电子处方审核时间缩短至秒级。</div>
              </div>
              <div className="tit">学术成长</div>
              <div className="desc last">
                <div>基层医生诊断方案匹配名医经验的匹配度达；</div>
                <div>88%提供专病数据库建设新渠道。</div>
              </div>
            </div>
          </div>
          <div className="item">
            <div className="sTitle sBg2">基层医疗/养老机构</div>
            <div className="texts">
              <div className="tit">中医药传承</div>
              <div className="desc">
                <div>名医诊疗经验数字化保存效率提升90%（对比传统纸质记录）；</div>
                <div>古籍数据解析速度提升20倍（AI自动标注关键信息）；</div>
                <div>循证方案生成时间1周缩短至1小时。</div>
              </div>
              <div className="tit">辅助诊疗</div>
              <div className="desc last">
                <div>AI辅助辨证准确率达92%（对比年轻医师独立辨证的78%）； </div>
                <div>用药方案个性化匹配度提升40%。</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="fifthParty">
        <div className="title">特色服务</div>
        <div className="content">
          <div className="tabs">
            <div
              className={`tab ${activeTabService === 0 ? 'active' : ''}`}
              onClick={() => {
                setServiceTimer();
                setActiveTabService(0);
              }}
            >
              中医智库
            </div>
            <div
              className={`tab ${activeTabService === 1 ? 'active' : ''}`}
              onClick={() => {
                setServiceTimer();
                setActiveTabService(1);
              }}
            >
              智能开方
            </div>
            <div
              className={`tab ${activeTabService === 2 ? 'active' : ''}`}
              onClick={() => {
                setServiceTimer();
                setActiveTabService(2);
              }}
            >
              治未病
            </div>
            <div className={`tabActiveLine posLeft_${activeTabService}`} />
          </div>
          {activeTabService === 0 && (
            <div className="main">
              <div className="texts">
                整合疾病百科、中国药典、中华本草、中药配伍、方剂大全、中医证候、中医法治、中医疾病、中医穴位等知识库，
                构建中医多维知识图谱，供医生速查穴位配伍、方剂组成等核心内容，传承岐黄精髓，赋能现代中医。
              </div>
              <img
                alt=""
                src={serviceZyzk}
              />
            </div>
          )}
          {activeTabService === 1 && (
            <div className="main">
              <div className="texts">
                融汇经典方剂与名家医案精髓，打造中医辩证论治的智能辅助开方平台，实现辩证论治、直接选方、协定选方、
                手动选方四种模式智能生成中医处方、西医处方和食疗处方。
              </div>
              <img
                alt=""
                src={serviceZnkf}
              />
            </div>
          )}
          {activeTabService === 2 && (
            <div className="main">
              <div className="texts">
                融汇《中国药典》、经典教材及古籍数据，结合成分-靶标-基因数据库，铸就“素山”中医药大模型，
                并衍生茶饮/药膳模型、中药模型、方剂模型三大智能模块。依托中医药大模型，融合个人健康数据，
                实现体质辨识，打造专属健康孪生的“我”，定制“未病先防”的个性化康养方案，以科技赋能传统中医，
                助力用户未病先防，智慧养生。
              </div>
              <img
                alt=""
                src={serviceZwb}
              />
            </div>
          )}
        </div>
      </div>
      <div className="sixthParty">
        <img
          alt=""
          className="bg6_user"
          src={bg6User}
        />
        <div className="title">应用场景</div>
        <div className="content">
          <div className="orgBg" />
          <div className="left">
            <div
              className={`item ${activeTabScene === 0 ? 'active' : ''}`}
              onClick={() => {
                setSceneTimer();
                setActiveTabScene(0);
              }}
            >
              智能预分（问）诊
            </div>
            <div
              className={`item ${activeTabScene === 1 ? 'active' : ''}`}
              onClick={() => {
                setSceneTimer();
                setActiveTabScene(1);
              }}
            >
              云诊室
            </div>
            <div
              className={`item ${activeTabScene === 2 ? 'active' : ''}`}
              onClick={() => {
                setSceneTimer();
                setActiveTabScene(2);
              }}
            >
              图文咨询
            </div>
            <div
              className={`item ${activeTabScene === 3 ? 'active' : ''}`}
              onClick={() => {
                setSceneTimer();
                setActiveTabScene(3);
              }}
            >
              极速咨询
            </div>
            <div
              className={`item ${activeTabScene === 4 ? 'active' : ''}`}
              onClick={() => {
                setSceneTimer();
                setActiveTabScene(4);
              }}
            >
              慢病随访
            </div>
            <div
              className={`item ${activeTabScene === 5 ? 'active' : ''}`}
              onClick={() => {
                setSceneTimer();
                setActiveTabScene(5);
              }}
            >
              健康助手
            </div>
            <div className={`tabActiveLine posLeft_${activeTabScene}`} />
          </div>
          <div className="right">
            <div className="tit">{sceneData[activeTabScene].title}</div>
            <div className="desc">{sceneData[activeTabScene].desc}</div>
            <img
              alt=""
              className="img"
              src={sceneData[activeTabScene].src}
            />
          </div>
        </div>
      </div>
      <div className="seventhParty">
        <div className="title">实践课程及沙盘</div>
        <div className="content">
          <div className="left">
            <div className="tab">
              <div style={{ top: `${tabClass === 0 ? 0 : 314}px` }} />
            </div>
            <div className="main">
              <div
                onClick={() => {
                  setClassTimer();
                  setTabClass(0);
                }}
              >
                <div className={`tit ${tabClass === 0 ? 'active' : ''}`}>课程教材</div>
                {tabClass === 0 && (
                  <div className="desc">
                    基于最新平台建设实践和理论编制课程教材，讲解互联网医院与中医药智慧服务的融合创新，
                    涵盖需求分析、产品设计、开发实现到部署运营全流程。通过真实案例解析，
                    培养学生符合智慧医疗时代的复合型开发能力，助力中医药数字化转型。
                  </div>
                )}
              </div>
              <div
                onClick={() => {
                  setClassTimer();
                  setTabClass(1);
                }}
              >
                <div className={`tit ${tabClass === 1 ? 'active' : ''}`}>实践沙盘</div>
                {tabClass === 1 && (
                  <div className="desc">
                    高度还原真实医疗场景，完整复现互联网医院从产品设计、研发、调试到发布全流程虚拟开发环境。
                    通过沉浸式交互实践，帮助学生掌握中医药智慧服务系统开发核心技能，
                    培养医工融合的复合型技术能力，助力智慧医疗人才培养。
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="right">
            <img
              alt=""
              className="classImg"
              src={classImg}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
