// 闻诊
import { getThemeImg } from '@/pages/aiChat/theme';
import React, { useEffect, useState, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useModel } from '@/hooks';
import { message } from 'antd';
import RecordRTC from 'recordrtc';
import { debounce } from '@/utils/common';
import { uploadForPc, auscultationCheck } from '@/services/AIChat';
import { voiceSample } from '@/services/selfTest';
import './index.less';

export interface SoundRecordRef {
  onSubmit: () => Promise<void>;
  onReset: () => void;
  onSampleData: () => void;
}

interface SoundRecordProps {
  personId: string;
  reportId: string;
  isCanStart: boolean;
  onGenerateAudio: () => void;
  onUploaded: () => void;
}

const SoundRecord = forwardRef<SoundRecordRef, SoundRecordProps>((props, ref) => {
  const { isCanStart = false, onGenerateAudio, personId, reportId, onUploaded } = props;
  console.log(isCanStart, 'isCanStart');
  const [model] = useModel();

  const themeImg = getThemeImg();

  const [textList] = useState<any[]>([
    {
      word: '嘘',
      pinyin: 'xū',
    },
    {
      word: '呵',
      pinyin: 'hē',
    },
    {
      word: '呼',
      pinyin: 'hū',
    },
    {
      word: '呬',
      pinyin: 'sī',
    },
    {
      word: '吹',
      pinyin: 'chuī',
    },
    {
      word: '嘻',
      pinyin: 'xī',
    },
  ]);

  // 当前文字索引
  const [curTextIndex, setCurTextIndex] = useState<number>(-1);
  // 当前字的倒计时
  const [currentWordCountdown, setCurrentWordCountdown] = useState<number>(0);

  // 使用ref存储最新的状态值供定时器访问
  const curTextIndexRef = useRef<number>(-1);
  const currentWordCountdownRef = useRef<number>(0);

  // 录音相关状态
  const [recording, setRecording] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioFileName, setAudioFileName] = useState<string>('');

  // 文件上传中状态
  const [uploading, setUploading] = useState<boolean>(false);

  // 录音和定时器相关的ref
  const recorderRef = useRef<RecordRTC | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const audioBlobRef = useRef<Blob | null>(null);

  // 清理定时器
  const clearTimers = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  // 开始录音
  const startRecording = debounce(async () => {
    // 请求麦克风权限
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioStreamRef.current = stream;

    // 没有权限
    if (!stream) {
      message.error('无法访问麦克风，请检查权限设置');
      return;
    }

    // 创建RecordRTC实例
    const recorder = new RecordRTC(stream, {
      type: 'audio',
      mimeType: 'audio/wav',
      recorderType: RecordRTC.StereoAudioRecorder,
      numberOfAudioChannels: 1,
      desiredSampRate: 16000,
      timeSlice: 1000,
    });

    recorderRef.current = recorder;
    // 开始录音
    recorder.startRecording();
    setRecording(true);
    setCurTextIndex(0);
    setCurrentWordCountdown(3);

    // 倒计时定时器（每秒更新）
    countdownTimerRef.current = setInterval(() => {
      if (currentWordCountdownRef.current === 0) {
        setCurTextIndex(curTextIndexRef.current + 1);
        curTextIndexRef.current += 1;
        // 检查是否已完成所有字的录制
        if (curTextIndexRef.current >= textList.length) {
          // 完成所有字的录制，自动停止录音
          console.log('完成所有字的录制，自动停止录音');
          stopRecording();
          return;
        }
        setCurrentWordCountdown(3);
        currentWordCountdownRef.current = 3;
      } else {
        setCurrentWordCountdown(currentWordCountdownRef.current - 1);
        currentWordCountdownRef.current -= 1;
      }
    }, 1000);
  }, 500);

  // 停止录音
  const stopRecording = debounce(async () => {
    // 停止录音并获取Blob
    recorderRef.current?.stopRecording(() => {
      if (curTextIndexRef.current === textList.length) {
        const audioBlob = recorderRef.current?.getBlob();

        // 检查audioBlob是否有效
        if (!audioBlob || audioBlob.size === 0) {
          message.error('录音失败，请重试');
          console.error('录音数据无效');
          return;
        }

        // 保存blob数据用于上传
        audioBlobRef.current = audioBlob;

        onGenerateAudio();

        // 检查浏览器是否支持URL.createObjectURL
        if (!window.URL || !window.URL.createObjectURL) {
          message.error('当前浏览器不支持音频预览功能');
          console.error('浏览器不支持URL.createObjectURL');
          return;
        }

        // 生成临时URL路径
        const temporaryUrl = URL.createObjectURL(audioBlob);
        setAudioUrl(temporaryUrl);

        // 生成简洁的文件名
        const now = new Date();
        const timestamp = now
          .toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          })
          .replace(/[/\s:]/g, '')
          .replace(/,/g, '_');
        const fileName = `录音_${timestamp}.wav`;
        setAudioFileName(fileName);

        message.success('录音完成！');
      }

      setRecording(false);
      setCurTextIndex(-1);
      curTextIndexRef.current = -1;
      setCurrentWordCountdown(0);
      currentWordCountdownRef.current = 0;

      clearTimers();

      // 安全清理录音器
      if (recorderRef.current) {
        recorderRef.current.destroy();
      }
      recorderRef.current = null;

      // 清理音频流
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
      }
      audioStreamRef.current = null;
    });
  }, 500);

  // 组件卸载时清理资源
  useEffect(() => {
    return () => {
      clearTimers();

      // 安全清理录音器
      if (recorderRef.current) {
        recorderRef.current.destroy();
      }
      recorderRef.current = null;

      // 清理音频流
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
      }
      audioStreamRef.current = null;

      // 清理URL
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }

      // 清理blob引用
      audioBlobRef.current = null;
    };
  }, []);

  // 动态生成波纹数量
  const waveCount: any[] = Array.from({ length: 21 });

  // 计算每个波形的高度（中间高，两边低）
  const calculateHeight = (index: number) => {
    const totalWaves = waveCount.length;
    const middleIndex = Math.floor(totalWaves / 2);
    const distanceFromMiddle = Math.abs(index - middleIndex);
    const maxDistance = Math.floor(totalWaves / 2);

    // 使用二次函数创建平滑的高度变化，中间最高
    // eslint-disable-next-line no-restricted-properties
    const heightRatio = 1 - ((distanceFromMiddle / maxDistance) ** 1.5);

    const minHeight = 8;
    const maxHeight = 48;

    return minHeight + (maxHeight - minHeight) * heightRatio;
  };

  // 计算每个波形的动画延迟
  const calculateDelay = (index: number) => {
    const totalWaves = waveCount.length;
    const middleIndex = Math.floor(totalWaves / 2);
    const distanceFromMiddle = Math.abs(index - middleIndex);
    const delayIncrement = 0.1;

    const delay = `${distanceFromMiddle * delayIncrement}s`;
    return delay;
  };

  // 上传文件
  const onSubmit = async () => {
    if (!audioBlobRef.current) {
      message.error('没有可上传的录音文件');
      return;
    }

    if (uploading) {
      message.warning('正在上传中，请稍候...');
      return;
    }

    try {
      setUploading(true);

      // 将Blob转换为File对象
      const audioFile = new File([audioBlobRef.current], audioFileName, {
        type: 'audio/wav',
        lastModified: Date.now(),
      });

      message.loading('正在上传录音文件...');

      // 调用上传接口
      uploadForPc([audioFile]).then(async (response: any) => {
        if (response[0]) {
          const uploadResult = response[0]?.resultObject;
          console.log('uploadResult', uploadResult);
          // 构建参数数组
          const paramsArray = [uploadResult].map((data: any) => {
            const { fileId, fileName, filePath } = data;
            return {
              personId,
              reportId,
              fileId,
              fileName,
              filePath,
            };
          });

          const res: any = await auscultationCheck(paramsArray);
          const { resultCode, resultMsg } = res;
          if (resultCode === '0') {
            // 上传成功
            message.success('上传成功');
            onUploaded();
          } else {
            message.error(resultMsg || '上传失败');
          }
        }
      });
    } catch (error) {
      console.error('上传失败:', error);
      message.error(`上传失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setUploading(false);
      message.destroy();
    }
  };

  // 重新录制
  const onReset = () => {
    setAudioUrl(null);
    setAudioFileName('');
    audioBlobRef.current = null;
  };

  // 使用 useImperativeHandle 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    onSubmit,
    onReset,
    onSampleData,
  }));

  // 生成样例数据
  const onSampleData = () => {
    voiceSample({ personId, reportId }).then((res: any) => {
      const { resultCode, resultObject, resultMsg } = res;
      if (resultCode === '0') {
        setAudioUrl(resultObject[0]?.filePathInServer);
        setAudioFileName(resultObject[0]?.fileName);
        onGenerateAudio();
        onUploaded();
        // 暂停录音
        setRecording(false);
        setCurTextIndex(-1);
        curTextIndexRef.current = -1;
        setCurrentWordCountdown(0);
        currentWordCountdownRef.current = 0;
        clearTimers();

        // 安全清理录音器
        if (recorderRef.current) {
          recorderRef.current.destroy();
        }
        recorderRef.current = null;

        // 清理音频流
        if (audioStreamRef.current) {
          audioStreamRef.current.getTracks().forEach(track => track.stop());
        }
        audioStreamRef.current = null;
      } else {
        message.error(resultMsg || '获取样例数据失败');
      }
    });
  };

  return (
    <div className={`sound-wrap ${model}`}>
      <div className="sound-inner-card">
        {/* 文字 */}
        <div className="sound-text-show">
          {textList.map((item, index) => {
            return (
              <div className={`hz-item ${curTextIndex === index ? 'active' : ''}`} key={index}>
                <div className="hz-text">{item.word}</div>
                <div className="py-text">{item.pinyin}</div>
              </div>
            );
          })}
        </div>
        <div className="bottom-c-flex">
          {/* 录音中 */}
          <div className="sound-record-show">
            <div className="flex-wrap">
              <div className="voice-effect">
                {waveCount.map((item, index) => {
                  return (
                    <div
                      key={index}
                      className={`wave ${recording ? 'active' : ''}`}
                      style={{
                        height: `${calculateHeight(index)}px`,
                        animationDelay: calculateDelay(index),
                      }}
                    />
                  );
                })}
              </div>
            </div>
            <div className="sound-record-text">倒计时:00:0{currentWordCountdown}</div>
          </div>
          <div>
            <img
              className={`sound-record-img ${!isCanStart ? 'no-click' : ''}`}
              src={recording ? themeImg.iconStop : themeImg.iconVoice}
              onClick={recording ? stopRecording : startRecording}
              alt="录音控制"
            />
            {!audioUrl ? (
              <div className="sound-record-tip">{recording ? '点击停止录音' : '点击上方话筒图标即可开始录音'}</div>
            ) : (
              <div className="recording-result">
                <div
                  onClick={() => {
                    const audio = new Audio(audioUrl);
                    audio.play();
                  }}
                  title="点击播放录音文件"
                >
                  {audioFileName || '录音文件'}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default SoundRecord;
