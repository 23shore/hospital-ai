// 智能导诊
import { getThemeImg } from '@/pages/aiChat/theme';
import { useModel } from '@/hooks';
import { Button, Divider, message, Spin } from 'antd';
import { useEffect, useMemo, useState, useRef } from 'react';
import PureTitle from '../PureTitle';
import TagGroup from '../TagGroup';
import SuperCanvas, { PartsType, SuperCanvasRef } from '../SuperCanvas';
import SearchInput from '../SearchInput';
import {
  getFamilyMembers,
  queryPartSymptomByCodes,
  querySymptomByCond,
  querySymptomRelByIds,
  selectBodyPartByCodeAndGender
} from '@/services/AIChat/guide';

// 素材
import icon_fz from '@/assets/image/AIChat/guide/icon_fz.png';
import icon_all_body from '@/assets/image/AIChat/guide/icon_all_body.png';

import './index.less';

export default function Index(props: { onChat: (parms: any, callback: () => void) => void }) {
  const { onChat } = props;

  // const [, setSearchParams] = useSearchParams();
  const [model] = useModel();

  const themeImg = getThemeImg();

  // SuperCanvas ref
  const mainCanvasRef = useRef<SuperCanvasRef>(null);
  const partCanvasRef = useRef<SuperCanvasRef>(null);

  // 家庭成员下拉列表
  const [familyMembers, setFamilyMembers] = useState<any[]>([]);

  // 当前选中的人
  const [currentFamily, setCurrentFamily] = useState<any>({});

  // 下拉选家庭成员
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);

  // 正面-头部图数据
  const frontHeadParts = useMemo<PartsType[]>(() => [
    // 鼻子
    {
      color: '#64ff00',
      imgUrl: themeImg.head4,
      partCode: 'NASAL',
      partName: '鼻子',
    },
    // 耳朵
    {
      color: '#ffff00',
      imgUrl: themeImg.head6,
      partCode: 'AURICULAR',
      partName: '耳朵',
    },
    // 口
    {
      color: '#ff3600',
      imgUrl: themeImg.head5,
      partCode: 'ORAL',
      partName: '口',
    },
    // 面部
    {
      color: '#7f1c05',
      imgUrl: themeImg.head3,
      partCode: 'FACIAL',
      partName: '面部',
    },
    // 脑部
    {
      color: '#f700d4',
      imgUrl: themeImg.head1,
      partCode: 'CEREBRAL',
      partName: '脑部',
    },
    // 眼睛
    {
      color: '#ff7f00',
      imgUrl: themeImg.head2,
      partCode: 'OCULAR',
      partName: '眼睛',
    },
    // 头发
    {
      color: '#00ffff',
      imgUrl: themeImg.head0,
      partCode: 'SCALP HAIR',
      partName: '头发',
    },
  ], [themeImg]);

  // 正面-颈部图数据
  const frontNeckParts = useMemo<PartsType[]>(() => [
    // 颈部相关
    {
      color: '#f9ff00',
      imgUrl: themeImg.neck0,
      partCode: 'CERVICAL REGION',
      partName: '颈部',
    },
    // 咽喉
    {
      color: '#00cfff',
      imgUrl: themeImg.neck1,
      partCode: 'THROAT',
      partName: '咽喉',
    },
  ], [themeImg]);

  // 正面-腹部图数据
  const frontAbdomenParts = useMemo<PartsType[]>(() => [
    // 左上腹
    {
      color: '#f1dfda',
      imgUrl: themeImg.belly2,
      partCode: 'LEFT HYPOCHONDRIAC REGION',
      partName: '左上腹',
    },
    // 上腹部
    {
      color: '#7803ff',
      imgUrl: themeImg.belly1,
      partCode: 'EPIGASTRIUM',
      partName: '上腹部',
    },
    // 右上腹
    {
      color: '#f9ff00',
      imgUrl: themeImg.belly0,
      partCode: 'RIGHT HYPOCHONDRIAC REGION',
      partName: '右上腹',
    },
    // 左中腹
    {
      color: '#7f1c05',
      imgUrl: themeImg.belly5,
      partCode: 'LEFT LUMBAR REGION',
      partName: '左中腹',
    },
    // 中腹部
    {
      color: '#00cfff',
      imgUrl: themeImg.belly4,
      partCode: 'PERIUMBILICAL AREA',
      partName: '中腹部',
    },
    // 右中腹
    {
      color: '#64ff00',
      imgUrl: themeImg.belly3,
      partCode: 'RIGHT LUMBAR REGION',
      partName: '右中腹',
    },
    // 左下腹
    {
      color: '#ff3600',
      imgUrl: themeImg.belly8,
      partCode: 'LLQ',
      partName: '左下腹',
    },
    // 下腹部
    {
      color: '#f700d4',
      imgUrl: themeImg.belly7,
      partCode: 'HYPOGASTRIC REGION',
      partName: '下腹部',
    },
    // 右下腹
    {
      color: '#ff7f00',
      imgUrl: themeImg.belly6,
      partCode: 'RLQ',
      partName: '右下腹',
    },
  ], [themeImg]);

  // 正面-胸部图数据
  const frontChestParts = useMemo<PartsType[]>(() => [
    // 剑突下
    {
      color: '#ff7f00',
      imgUrl: themeImg.chest4,
      partCode: 'SUBXIPHOID',
      partName: '剑突下',
    },
    // 心前区
    {
      color: '#ff3600',
      imgUrl: themeImg.chest3,
      partCode: 'PRECORDIUM',
      partName: '心前区',
    },
    // 胸骨后
    {
      color: '#f9ff00',
      imgUrl: themeImg.chest1,
      partCode: 'RETROSTERNAL',
      partName: '胸骨后',
    },
    // 腋窝
    {
      color: '#7803ff',
      imgUrl: themeImg.chest5,
      partCode: 'AXILLA',
      partName: '腋窝',
    },
    // 右胸
    {
      color: '#00cfff',
      imgUrl: themeImg.chest0,
      partCode: 'RIGHT THORACIC REGION',
      partName: '右胸',
    },
    // 左胸
    {
      color: '#7f1c05',
      imgUrl: themeImg.chest2,
      partCode: 'LEFT THORACIC REGION',
      partName: '左胸',
    },
  ], [themeImg]);

  // 正面-腿部图数据
  const frontLegParts = useMemo<PartsType[]>(() => [
    // 大腿
    {
      color: '#f700d4',
      imgUrl: themeImg.leg0,
      partCode: 'THIGH',
      partName: '大腿',
    },
    // 腘窝
    {
      color: '#ff7f00',
      imgUrl: themeImg.leg2,
      partCode: 'POPLITEAL FOSSA',
      partName: '腘窝',
    },
    // 脚
    {
      color: '#0055ff',
      imgUrl: themeImg.leg6,
      partCode: 'PES',
      partName: '脚',
    },
    // 脚踝
    {
      color: '#64ff00',
      imgUrl: themeImg.leg4,
      partCode: 'TALOCRURAL REGION',
      partName: '脚踝',
    },
    // 膝盖
    {
      color: '#ff3600',
      imgUrl: themeImg.leg1,
      partCode: 'GENU',
      partName: '膝盖',
    },
    // 小腿
    {
      color: '#7f1c05',
      imgUrl: themeImg.leg3,
      partCode: 'CRURAL REGION',
      partName: '小腿',
    },
    // 足根部
    {
      color: '#fcfc00',
      imgUrl: themeImg.leg5,
      partCode: 'CALCANEAL REGION',
      partName: '足根部',
    },
  ], [themeImg]);

  // 正面-手臂图数据
  const frontArmParts = useMemo<PartsType[]>(() => [
    // 上臂
    {
      color: '#7f1c05',
      imgUrl: themeImg.arm0,
      partCode: 'BRACHIUM',
      partName: '上臂',
    },
    // 前臂
    {
      color: '#00cfff',
      imgUrl: themeImg.arm2,
      partCode: 'ANTEBRACHIUM',
      partName: '前臂',
    },
    // 手
    {
      color: '#7803ff',
      imgUrl: themeImg.arm4,
      partCode: 'MANUS',
      partName: '手',
    },
    // 手腕
    {
      color: '#ff7f00',
      imgUrl: themeImg.arm3,
      partCode: 'WRIST',
      partName: '手腕',
    },
    // 手肘
    {
      color: '#f9ff00',
      imgUrl: themeImg.arm1,
      partCode: 'ELBOW',
      partName: '手肘',
    },
  ], [themeImg]);

  // 背面-背部图数据
  const backBackParts = useMemo<PartsType[]>(() => [
    // 脊柱
    {
      color: '#165ba5',
      imgUrl: themeImg.back1,
      partCode: 'SPINE',
      partName: '脊柱',
    },
    // 肩部
    {
      color: '#f9380b',
      imgUrl: themeImg.back0,
      partCode: 'SHOULDER REGION',
      partName: '肩部',
    },
    // 腰部
    {
      color: '#60b218',
      imgUrl: themeImg.back2,
      partCode: 'LUMBAR REGION',
      partName: '腰部',
    },
  ], [themeImg]);

  // 女性-正面-【体位图】数据
  const femaleFrontParts = useMemo<PartsType[]>(() => [
    // 头部
    {
      color: '#ffff00',
      imgUrl: themeImg.femaleFrontHead,
      partCode: 'HEAD',
      partName: '头部',
      imgUrlDefault: themeImg?.headDefault,
      imgUrlColor: themeImg?.headColor,
      partsList: frontHeadParts,
    },
    // 颈部
    {
      color: '#00ffff',
      imgUrl: themeImg.femaleFrontNeck,
      partCode: 'CERVICAL',
      partName: '颈部',
      imgUrlDefault: themeImg?.neckDefault,
      imgUrlColor: themeImg?.neckColor,
      partsList: frontNeckParts,
    },
    // 腹部
    {
      color: '#1d2088',
      imgUrl: themeImg.femaleFrontAbdomen,
      partCode: 'ABDOMINAL',
      partName: '腹部',
      imgUrlDefault: themeImg?.bellyDefault,
      imgUrlColor: themeImg?.bellyColor,
      partsList: frontAbdomenParts,
    },
    // 胸部
    {
      color: '#fdb18f',
      imgUrl: themeImg.femaleFrontChest,
      partCode: 'THORACIC',
      partName: '胸部',
      imgUrlDefault: themeImg?.chestDefault,
      imgUrlColor: themeImg?.chestColor,
      partsList: frontChestParts,
    },
    // 腿部
    {
      color: '#ff00ff',
      imgUrl: themeImg.femaleFrontLeg,
      partCode: 'LOWER LIMB',
      partName: '腿部',
      imgUrlDefault: themeImg?.legDefault,
      imgUrlColor: themeImg?.legColor,
      partsList: frontLegParts,
    },
    // 手臂
    {
      color: '#ff0000',
      imgUrl: themeImg.femaleFrontArm,
      partCode: 'UPPER LIMB',
      partName: '手臂',
      imgUrlDefault: themeImg?.armDefault,
      imgUrlColor: themeImg?.armColor,
      partsList: frontArmParts,
    },
    // 生殖器
    {
      color: '#ffffff',
      imgUrl: themeImg.femaleFrontUterus,
      partCode: 'GENITALIA',
      partName: '生殖器',
      imgUrlDefault: '',
      imgUrlColor: '',
      partsList: [],
    },
  ], [themeImg, frontHeadParts, frontNeckParts, frontAbdomenParts, frontChestParts, frontLegParts, frontArmParts]);

  // 女性-背面-【体位图】数据
  const femaleBackParts = useMemo<PartsType[]>(() => [
    // 枕部
    {
      color: '#ffff00',
      imgUrl: themeImg.femaleBackHead,
      partCode: 'OCCIPITAL',
      partName: '枕部',
      imgUrlDefault: '',
      imgUrlColor: '',
      partsList: [],
    },
    // 后颈部
    {
      color: '#00ffff',
      imgUrl: themeImg.femaleBackNeck,
      partCode: 'NUCHAL',
      partName: '后颈部',
      imgUrlDefault: '',
      imgUrlColor: '',
      partsList: [],
    },
    // 背部
    {
      color: '#00ff00',
      imgUrl: themeImg.femaleBackBack,
      partCode: 'DORSAL',
      partName: '背部',
      imgUrlDefault: themeImg?.backDefault,
      imgUrlColor: themeImg?.backColor,
      partsList: backBackParts,
    },
    // 腿部
    {
      color: '#ff00ff',
      imgUrl: themeImg.femaleBackLeg,
      partCode: 'LOWER LIMB',
      partName: '腿部',
      imgUrlDefault: themeImg?.legDefault,
      imgUrlColor: themeImg?.legColor,
      partsList: frontLegParts,
    },
    // 手臂
    {
      color: '#ff0000',
      imgUrl: themeImg.femaleBackArm,
      partCode: 'UPPER LIMB',
      partName: '手臂',
      imgUrlDefault: themeImg?.armDefault,
      imgUrlColor: themeImg?.armColor,
      partsList: frontArmParts,
    },
    // 臀部
    {
      color: '#ffffff',
      imgUrl: themeImg.femaleBackHip,
      partCode: 'GLUTEAL',
      partName: '臀部',
      imgUrlDefault: '',
      imgUrlColor: '',
      partsList: [],
    },
  ], [themeImg, backBackParts, frontLegParts, frontArmParts]);

  // 男性-正面-【体位图】数据
  const maleFrontParts = useMemo<PartsType[]>(() => [
    // 头部
    {
      color: '#8d3817',
      imgUrl: themeImg.maleFrontHead,
      partCode: 'HEAD',
      partName: '头部',
      imgUrlDefault: themeImg?.headDefault,
      imgUrlColor: themeImg?.headColor,
      partsList: frontHeadParts,
    },
    // 颈部
    {
      color: '#00ffff',
      imgUrl: themeImg.maleFrontNeck,
      partCode: 'CERVICAL',
      partName: '颈部',
      imgUrlDefault: themeImg?.neckDefault,
      imgUrlColor: themeImg?.neckColor,
      partsList: frontNeckParts,
    },
    // 腹部
    {
      color: '#1d2088',
      imgUrl: themeImg.maleFrontAbdomen,
      partCode: 'ABDOMINAL',
      partName: '腹部',
      imgUrlDefault: themeImg?.bellyDefault,
      imgUrlColor: themeImg?.bellyColor,
      partsList: frontAbdomenParts,
    },
    // 胸部
    {
      color: '#ff0000',
      imgUrl: themeImg.maleFrontChest,
      partCode: 'THORACIC',
      partName: '胸部',
      imgUrlDefault: themeImg?.chestDefault,
      imgUrlColor: themeImg?.chestColor,
      partsList: frontChestParts,
    },
    // 腿部
    {
      color: '#009944',
      imgUrl: themeImg.maleFrontLeg,
      partCode: 'LOWER LIMB',
      partName: '腿部',
      imgUrlDefault: themeImg?.legDefault,
      imgUrlColor: themeImg?.legColor,
      partsList: frontLegParts,
    },
    // 手臂
    {
      color: '#e4007f',
      imgUrl: themeImg.maleFrontArm,
      partCode: 'UPPER LIMB',
      partName: '手臂',
      imgUrlDefault: themeImg?.armDefault,
      imgUrlColor: themeImg?.armColor,
      partsList: frontArmParts,
    },
    // 生殖器
    {
      color: '#0000ff',
      imgUrl: themeImg.maleFrontProstate,
      partCode: 'GENITALIA',
      partName: '生殖器',
      imgUrlDefault: '',
      imgUrlColor: '',
      partsList: [],
    },
  ], [themeImg, frontHeadParts, frontNeckParts, frontAbdomenParts, frontChestParts, frontLegParts, frontArmParts]);

  // 男性-背面-【体位图】数据
  const maleBackParts = useMemo<PartsType[]>(() => [
    // 枕部
    {
      color: '#8d3817',
      imgUrl: themeImg.maleBackHead,
      partCode: 'OCCIPITAL',
      partName: '枕部',
      imgUrlDefault: '',
      imgUrlColor: '',
      partsList: [],
    },
    // 后颈部
    {
      color: '#00ffff',
      imgUrl: themeImg.maleBackNeck,
      partCode: 'NUCHAL',
      partName: '后颈部',
      imgUrlDefault: '',
      imgUrlColor: '',
      partsList: [],
    },
    // 腿部
    {
      color: '#009944',
      imgUrl: themeImg.maleBackLeg,
      partCode: 'LOWER LIMB',
      partName: '腿部',
      imgUrlDefault: themeImg?.legDefault,
      imgUrlColor: themeImg?.legColor,
      partsList: frontLegParts,
    },
    // 手臂
    {
      color: '#e4007f',
      imgUrl: themeImg.maleBackArm,
      partCode: 'UPPER LIMB',
      partName: '手臂',
      imgUrlDefault: themeImg?.armDefault,
      imgUrlColor: themeImg?.armColor,
      partsList: frontArmParts,
    },
    // 背部
    {
      color: '#fff100',
      imgUrl: themeImg.maleBackBack,
      partCode: 'DORSAL',
      partName: '背部',
      imgUrlDefault: themeImg?.backDefault,
      imgUrlColor: themeImg?.backColor,
      partsList: backBackParts,
    },
    // 臀部
    {
      color: '#0000ff',
      imgUrl: themeImg.maleBackHip,
      partCode: 'GLUTEAL',
      partName: '臀部',
      imgUrlDefault: '',
      imgUrlColor: '',
      partsList: [],
    },
  ], [themeImg, frontLegParts, frontArmParts, backBackParts]);

  // 正面还是反面
  const [isFront, setIsFront] = useState<boolean>(true);

  // 当前选择的一级部位(显示标题用的)
  const [currentPart, setCurrentPart] = useState<PartsType>();

  // 右侧页面处于什么状态：0-初始默认展示常见症状；1-部位图供选(下一步)；2-已选某个部位去查询症状（下一步）；3-已选+其他症状（开始分析）；
  const [renderState, setRenderState] = useState<number>(0);

  // 获取常见症状list数据
  const [symptomByCondOptions, setSymptomByCondOptions] = useState<{ label: string, value: string }[]>([]);

  // 已选中的某部位查询出来的症状数据
  const [partOptions, setPartOptions] = useState<{ label: string, value: string }[]>([]);

  // 已选中的某部位-选中的症状值
  const [partSelectedValue, setPartSelectedValue] = useState<{ label: string, value: string }[]>([]);

  // 部位是否可见
  const [hasVisiblePart, setHasVisiblePart] = useState<boolean>(false);

  // 某个部位查询出来的症状
  const [partSymptomOptions, setPartSymptomOptions] = useState<{ label: string, value: string }[]>([]);

  // 已选中[某个部位查询出来的症状]症状值
  const [partSymptomSelectedValue, setPartSymptomSelectedValue] = useState<{ label: string, value: string }[]>([]);

  // 其他关联症状
  const [otherSymptomOptions, setOtherSymptomOptions] = useState<{ label: string, value: string }[]>([]);

  // 已选其他关联症状值
  const [otherSymptomOptionsValue, setOtherSymptomOptionsValue] = useState<{ label: string, value: string }[]>([]);

  // 页面初始化loading（家庭成员加载）
  const [pageLoading, setPageLoading] = useState<boolean>(true);

  // 提交分析loading
  const [loading, setLoading] = useState<boolean>(false);

  // 常见症状加载状态
  const [symptomByCondLoading, setSymptomByCondLoading] = useState<boolean>(false);

  // 部位选项加载状态
  const [partOptionsLoading, setPartOptionsLoading] = useState<boolean>(false);

  // 部位症状加载状态
  const [partSymptomLoading, setPartSymptomLoading] = useState<boolean>(false);

  // 其他症状加载状态
  const [otherSymptomLoading, setOtherSymptomLoading] = useState<boolean>(false);

  // 初始化
  useEffect(() => {
    // 获取下拉人员
    getFamilyMembersData();
  }, []);

  // 下拉选择家庭成员
  const handleUserClick = async () => {
    setShowUserDropdown(!showUserDropdown);
    // 获取下拉人员
    getFamilyMembersData();
  }

  // 获取下拉人员
  const getFamilyMembersData = async () => {
    setPageLoading(true);
    const { resultCode, resultObject } = await getFamilyMembers({});
    if (resultCode === '0') {
      // 默认选中自己（relationship: "本人"）
      const selfUser = resultObject.find((v: any) => v.relationship === '本人');
      if (!currentFamily?.personId) {
        setCurrentFamily({ ...selfUser, label: selfUser?.personName, value: selfUser?.personId });
        // 获取常见症状list数据
        querySymptomByCondData([selfUser?.sexNum]);
      }
      // 复制列表
      setFamilyMembers(resultObject.map((v: any) => ({
        ...v,
        label: v.personName,
        value: v.personId,
      })));
    }
    setPageLoading(false);
  }

  // 选中某个人
  const handleSelectUserClick = (e: any, item: any) => {
    e.stopPropagation();
    // 设置当前选中的人
    setCurrentFamily(item);
    // 获取常见症状list数据
    querySymptomByCondData([item?.sexNum]);
    // 重置选择区域
    mainCanvasRef?.current?.resetCanvas?.();
    partCanvasRef?.current?.resetCanvas?.();
    // 初始化数据
    setShowUserDropdown(false);
    setPartSelectedValue([]);
    setPartSymptomSelectedValue([]);
    setPartOptions([]);
    setPartSymptomOptions([]);
    setHasVisiblePart(false);
    setRenderState(0);
  }

  // 获取常见症状list数据
  const querySymptomByCondData = async (genders: string[]) => {
    setSymptomByCondLoading(true);
    const { resultCode, resultObject } = await querySymptomByCond({ isCommon: 1, genders });
    if (resultCode === '0') {
      const resData = resultObject || [];
      setSymptomByCondOptions(resData?.map((v: any) => ({ ...v, label: v.symptomName, value: v.symptomId })));
    }
    setSymptomByCondLoading(false);
  }

  // 翻转
  const handleFlipClick = () => {
    setIsFront(!isFront);
    // 重置数据
    setPartOptions([]);
    setPartSymptomOptions([]);
    setPartSelectedValue([]);
    setPartSymptomSelectedValue([]);
    setOtherSymptomOptionsValue([]);
    setOtherSymptomOptions([]);
    setRenderState(0);
    setCurrentPart(undefined);
    setHasVisiblePart(false);
    // 重置canvas
    mainCanvasRef?.current?.resetCanvas?.();
    partCanvasRef?.current?.resetCanvas?.();
  }

  // 全身
  const handleAllBodyClick = async () => {
    setRenderState(2);
    setPartSymptomLoading(true);
    const { resultCode, resultObject } = await querySymptomByCond({ genders: [currentFamily?.sexNum] });
    if (resultCode === '0') {
      const resData = resultObject || [];
      setPartSymptomOptions(resData?.map((v: any) => ({ ...v, label: v.symptomName, value: v.symptomId })));
      // 清空其他数据
      setPartSymptomSelectedValue([]);
      setPartOptions([]);
      setPartSelectedValue([{ label: '全身', value: 'ALL' }]);
      setOtherSymptomOptions([]);
      setOtherSymptomOptionsValue([]);
      setCurrentPart(undefined);
      setHasVisiblePart(false);
    }
    setPartSymptomLoading(false);
  }

  // 点击左侧人像的颜色部位
  const handlePartColorClick = async (item: PartsType) => {
    console.log(item);
    // if (item?.partCode !== "HEAD") {
    //   message.info('除了头部，其他部位正在疯狂的开发中');
    //   return;
    // }
    if (item?.partCode) {
      // 初始化数据
      setHasVisiblePart(false);
      setPartSymptomOptions([]);
      setPartSymptomSelectedValue([]);
      setPartSelectedValue([]);
      setOtherSymptomOptions([]);
      setOtherSymptomOptionsValue([]);
      setPartOptions([]);
      // 记录当前选择的一级部位
      setCurrentPart(item);
      // 切局部图和部位选择组件
      setRenderState(1);
      // 根据性别和部位code获取部位数据列表
      setPartOptionsLoading(true);
      const { resultCode, resultObject } = await selectBodyPartByCodeAndGender({
        gender: currentFamily?.sexNum,
        partCode: item?.partCode,
      });
      if (resultCode === '0') {
        const resData = resultObject || [];
        // 部位是否存在可见，只要存在可见，就把部位图展示出来
        const _hasVisiblePart = resData?.some((v: any) => v.isVisible === 'Y');
        setHasVisiblePart(_hasVisiblePart);
        if (_hasVisiblePart) {
          // 存在可见：把不可见初始化到值里面去
          setPartOptions(resData?.filter((v: any) => v.isVisible === 'N')?.map((v: any) => ({ ...v, label: v.partName, value: v.partCode })));
        } else {
          // 不存在可见（全部不可见）：全部赋值，全部用按钮选择，不用部位图选择
          setPartOptions(resData?.map((v: any) => ({ ...v, label: v.partName, value: v.partCode })));
        }
      }
      setPartOptionsLoading(false);
    }
  };

  // 点击二级部位图色块
  const handleChildPartColorClick = async (item: PartsType) => {
    console.log(item);
    if (item?.partCode) {
      // 根据性别和部位code获取部位数据列表
      const { resultCode, resultObject } = await selectBodyPartByCodeAndGender({
        gender: currentFamily?.sexNum,
        partCode: item?.partCode,
      });
      if (resultCode === '0') {
        const resData = resultObject || [];
        // 如果没有三级部位，将当前二级做为已选部位; 如果有三级，将partSelectedValue清空；
        if (resData?.length > 0) {
          setPartSelectedValue([]);
        } else {
          setPartSelectedValue([{ label: item?.partName, value: item?.partCode }]);
        }

        // 把值去重放入 partOptions
        const newPartOptions = resData?.map((v: any) => ({ ...v, label: v.partName, value: v.partCode }));
        setPartOptions([...new Set([...partOptions, ...newPartOptions])]);
      }
    }
  };

  // 点击二级部位图下面的【下一步】按钮
  const handleChildPartNextStep = async () => {
    // 校验：
    if (partSelectedValue?.length === 0) {
      message.warning('请选择部位');
      return;
    }

    setRenderState(2);
    // 根据性别和部位code获取部位数据列表
    setPartSymptomLoading(true);
    const { resultCode, resultObject } = await queryPartSymptomByCodes({
      gender: currentFamily?.sexNum,
      partCodes: [partSelectedValue[0]?.value],
    });
    if (resultCode === '0') {
      const resData = resultObject || [];
      // 清空已选
      setPartSymptomSelectedValue([]);
      // 渲染所有症状-供选
      setPartSymptomOptions(resData?.map((v: any) => ({ ...v, label: v.relatedSymptomName, value: v.symptomId })));
    }
    setPartSymptomLoading(false);
  }

  // 已选症状下一步
  const handlePartSymptomNextStep = async () => {
    // 校验：
    if (partSymptomSelectedValue?.length === 0) {
      message.warning('请选择症状');
      return;
    }
    setRenderState(3);
    // 查询关联症状
    querySymptomRelDataByIds(partSymptomSelectedValue?.map((v: any) => v.value));
  }

  // 查询关联症状
  const querySymptomRelDataByIds = async (symptomListIds: string[]) => {
    setOtherSymptomLoading(true);
    const { resultCode, resultObject }: any = await querySymptomRelByIds(symptomListIds);
    if (resultCode === '0') {
      const resData = resultObject || [];
      const handleData = resData?.map((v: any) => ({ ...v, value: v.relatedSymptomId, label: v.relatedSymptomName }));
      setOtherSymptomOptions(handleData);
    }
    setOtherSymptomLoading(false);
  }

  // 点击【开始分析】按钮
  const handleStartAnalysis = async () => {
    console.log('开始分析');
    setLoading(true);
    onChat({
      hospitalId: '10152', // 国医堂医院先写死, 暂时接口没人有时间改
      bodyPart: partSelectedValue[0]?.label,
      personId: currentFamily?.personId,
      age: currentFamily?.age,
      symptoms: partSymptomSelectedValue?.map((v: any) => v.label),
    }, () => setLoading(false));
  }

  const handleSearch = async (value: any) => {
    console.log('搜索', currentFamily, value);
    if (value.symptomId) {
      setPartSymptomSelectedValue([{ ...value, label: value.symptomName, value: value.symptomId }]);
      // 校验：
      if (!value?.symptomId) {
        message.warning('请选择症状');
        return;
      }
      setRenderState(3);
      // 查询关联症状
      querySymptomRelDataByIds([value.symptomId]);
    }
  }

  return (
    <Spin spinning={pageLoading} size="large">
      <div className="guide-card-wrap">
        {/* 左侧 */}
        <div className="guide-card-left">
          <div className="gcl-title">
            <div className="name">{currentFamily?.personName?.length > 4 ? currentFamily?.personName?.slice(0, 4) + '...' : currentFamily?.personName}</div>
            <span className="age">{currentFamily?.age || 0}岁</span>
            <Divider type="vertical" />
            <span className="gender">{currentFamily?.sex}</span>
            <img src={themeImg.iconCheck} alt="" onClick={handleUserClick} />
            {/* 下拉 */}
            {
              showUserDropdown &&
              <div className="gcl-title-dropdown">
                {
                  familyMembers?.map((v: any) => <div key={v?.id} onClick={(e) => handleSelectUserClick(e, v)}>{v.personName}</div>)
                }
              </div>
            }
          </div>
          <div className={`gcl-content ${model}`}>
            <div className="gcl-body">
              <SuperCanvas
                ref={mainCanvasRef}
                allCanvasId="guide-user-all"
                colorCanvasId="guide-user-color"
                parts={isFront ? (currentFamily?.sexNum === '1' ? maleFrontParts : femaleFrontParts) : (currentFamily?.sexNum === '1' ? maleBackParts : femaleBackParts)}
                allImageUrl={isFront ? (currentFamily?.sexNum === '1' ? themeImg.maleFrontAll : themeImg.femaleFrontAll) : (currentFamily?.sexNum === '1' ? themeImg.maleBackAll : themeImg.femaleBackAll)}
                colorImageUrl={isFront ? (currentFamily?.sexNum === '1' ? themeImg.maleFrontColor : themeImg.femaleFrontColor) : (currentFamily?.sexNum === '1' ? themeImg.maleBackColor : themeImg.femaleBackColor)}
                onColorClick={handlePartColorClick}
              />
            </div>

            {/* 左下角：翻转 + 全身 */}
            <div className="option-btns">
              <div className="item" onClick={handleFlipClick}>
                <img src={icon_fz} alt="" />
                <div>翻转</div>
              </div>
              <Divider type="horizontal" />
              <div className="item" onClick={handleAllBodyClick}>
                <img src={icon_all_body} alt="" />
                <div>全身</div>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧 */}
        <div className="guide-card-right">
          {/* 默认-常见症状 */}
          {
            renderState === 0 && (
              <div className="gcr-default-symptoms">
                <SearchInput sex={currentFamily?.sexNum as '1' | '2'} personId={currentFamily?.personId} onSearch={handleSearch} />
                <PureTitle title="常见症状" />
                <TagGroup
                  loading={symptomByCondLoading}
                  options={symptomByCondOptions}
                  value={partSymptomSelectedValue}
                  onValueChange={(value) => setPartSymptomSelectedValue(value)}
                />
                {
                  !symptomByCondLoading && <Button className="operation-btn" color="primary" variant="outlined" size="large" block shape="round" onClick={handlePartSymptomNextStep}>下一步</Button>
                }
              </div>
            )
          }

          {/* 选中某部位-canvas */}
          {
            renderState === 1 && (
              <div className="gcr-selected-part">
                <PureTitle title={`${currentPart?.partName}`} />
                <TagGroup
                  loading={partOptionsLoading}
                  options={partOptions}
                  value={partSelectedValue}
                  isMultiple={false}
                  onValueChange={(value) => {
                    setPartSelectedValue(value);
                    partCanvasRef?.current?.resetCanvas?.();
                  }}
                />
                {
                  hasVisiblePart ? (
                    <div className="gcr-user-part">
                      <SuperCanvas
                        ref={partCanvasRef}
                        allCanvasId="guide-user-part-all"
                        colorCanvasId="guide-user-part-color"
                        parts={currentPart?.partsList || []}
                        allImageUrl={currentPart?.imgUrlDefault || ''}
                        colorImageUrl={currentPart?.imgUrlColor || ''}
                        onColorClick={handleChildPartColorClick}
                      />
                    </div>
                  ) : <div className="gcr-user-part" />
                }
                {
                  !partOptionsLoading && <Button className="operation-btn" color="primary" variant="outlined" size="large" block shape="round" onClick={handleChildPartNextStep}>下一步</Button>
                }
              </div>
            )
          }

          {/* 已选某个部位去查询症状（下一步） */}
          {
            renderState === 2 && (
              <div className="gcr-selected-symptoms">
                <PureTitle title={`${partSelectedValue[0]?.label || '全身'}部位症状`} />
                <TagGroup
                  loading={partSymptomLoading}
                  isMultiple={false}
                  options={partSymptomOptions}
                  value={partSymptomSelectedValue}
                  onValueChange={(value) => setPartSymptomSelectedValue(value)}
                />
                {
                  !partSymptomLoading && <Button className="operation-btn" color="primary" variant="outlined" size="large" block shape="round" onClick={handlePartSymptomNextStep}>下一步</Button>
                }
              </div>
            )
          }


          {/* 已选症状 + 是否有以下症状 */}
          {
            renderState === 3 && (
              <div className="gcr-selected-symptoms">
                <PureTitle title="已选症状" />
                <TagGroup
                  disabled
                  options={partSymptomSelectedValue}
                  value={[]} // 只是展示一下，不要选择状态了
                />
                <PureTitle title="是否有以下症状" />
                <TagGroup
                  loading={otherSymptomLoading}
                  options={otherSymptomOptions}
                  value={otherSymptomOptionsValue}
                  onValueChange={(value) => setOtherSymptomOptionsValue(value)}
                />
                {
                  !otherSymptomLoading && <Button className="operation-btn" color="primary" variant="outlined" size="large" block shape="round" loading={loading || false} onClick={handleStartAnalysis}>开始分析</Button>
                }
              </div>
            )
          }
        </div>
      </div>
    </Spin>
  );
}
