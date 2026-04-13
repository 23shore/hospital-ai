/*
 * @Author: Marshall
 * @Date: 2026-04-05 21:33:33
 * @LastEditors: Marshall
 * @LastEditTime: 2026-04-06 11:42:27
 * @Description: 色卡调节页面
 * @FilePath: /hospital-smart-ai-helper/src/pages/mirrorH5/color-palette/index.tsx
 */
import './index.less';
import React, { useRef, useState } from 'react';
import { history } from 'umi';
import { ArrowLeftOutlined, UploadOutlined, EllipsisOutlined } from '@ant-design/icons';
import { Button, message, Radio } from 'antd';

function RangeSlider(props: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const { value, min, max, step, onChange } = props;
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      className="customRange sliderControl"
      style={{
        background: `linear-gradient(90deg, #d35905 ${percent}%, #e9f0ff ${percent}%)`,
      }}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

const openOptions = [
  { label: '打开', value: 1 },
  { label: '关闭', value: 0 },
];

export default function MirrorH5ColorPalette() {
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const [intensity, setIntensity] = useState<number>(1);
  const [whiteBalance, setWhiteBalance] = useState<number>(1);
  const [warmCorrection, setWarmCorrection] = useState<number>(1);
  const [brightnessBalance, setBrightnessBalance] = useState<number>(1);
  const [originalImage, setOriginalImage] = useState<string>('');
  const [restoredImage, setRestoredImage] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [debugging, setDebugging] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUploadClick = () => {
    uploadRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const objectUrl = URL.createObjectURL(file);
      setOriginalImage(objectUrl);
      setRestoredImage('');
      message.success('色卡图片已选择');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleDebug = async () => {
    if (!originalImage) {
      message.warning('请先上传色卡图片');
      return;
    }

    setDebugging(true);
    setTimeout(() => {
      setRestoredImage("https://saas-2-min-pro.oss-cn-hangzhou.aliyuncs.com/images/hospital-app/restored_1.jpg");
      message.success('调试完成');
      setDebugging(false);
    }, 800);
  };

  const handleSave = async () => {
    if (!originalImage) {
      message.warning('请先上传色卡图片');
      return;
    }

    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      message.success('保存成功');
    }, 800);
  };

  return (
    <div className="mirrorColorPalettePage">
      <div className="topBar">
        <ArrowLeftOutlined className="backIcon" onClick={() => history.goBack()} />
        <div className="pageTitle">设置</div>
        <EllipsisOutlined className="moreIcon" />
      </div>

      <div className="mainCard">
        <div className="sectionTitle">色卡校验</div>

        <div className="imageRow">
          <div className="imageCard">
            <div className="imageLabel">原图</div>
            <div className="imagePreview imagePreviewLeft">
              {originalImage ? (
                <img src={originalImage} alt="原图" />
              ) : (
                <div className="placeholderText">请上传色卡图</div>
              )}
            </div>
          </div>
          <div className="imageCard">
            <div className="imageLabel">还原后</div>
            <div className="imagePreview imagePreviewRight">
              {restoredImage ? (
                <img src={restoredImage} alt="还原后" />
              ) : (
                <div className="placeholderText">等待调试结果</div>
              )}
            </div>
          </div>
        </div>

        <div className="uploadButton">
          <Button icon={<UploadOutlined />} type="default" onClick={handleUploadClick} loading={uploading}>
            重新上传
          </Button>
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        <div className="controlPanel">
          <div className="controlItem">
            <div className="itemHeader">
              <span>强度矫正</span>
            </div>
            <div className="itemBody">
              <div className="itemMarker">弱</div>
              <RangeSlider
                value={intensity}
                onChange={setIntensity}
                min={0}
                max={2}
                step={0.1}
              />
              <div className="itemFooter">强</div>
            </div>

          </div>

          <div className="controlItem">
            <div className="itemHeader">
              <span>白平衡</span>
            </div>
            <div className="itemMarker">弱</div>
            <RangeSlider
              value={whiteBalance}
              onChange={setWhiteBalance}
              min={0}
              max={2}
              step={0.1}
            />
            <div className="itemFooter">强</div>
          </div>

          <div className="controlItem rowControl">
            <div className="itemHeader">
              <span>暖色矫正</span>
            </div>
            <Radio.Group
              options={openOptions}
              onChange={(e) => setWarmCorrection(e.target.value)}
              value={warmCorrection}
              buttonStyle="solid"
            />
          </div>

          <div className="controlItem rowControl">
            <div className="itemHeader">
              <span>亮度平衡</span>
            </div>
            <Radio.Group
              options={openOptions}
              onChange={(e) => setBrightnessBalance(e.target.value)}
              value={brightnessBalance}
              buttonStyle="solid"
            />
          </div>
        </div>
      </div>



      <div className="actionFooter">
        <Button className="outlineBtn" onClick={handleDebug} loading={debugging}>
          调试
        </Button>
        <Button className="solidBtn" type="primary" onClick={handleSave} loading={saving}>
          保存
        </Button>
      </div>
    </div>
  );
}
