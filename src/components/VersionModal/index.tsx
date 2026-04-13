/* eslint-disable no-nested-ternary */
import React, { useState, useEffect, useRef } from 'react';
import { CloseCircleOutlined } from '@ant-design/icons';
import { Modal } from 'antd';
import { request } from 'umi';
import './index.less';

type VersionInfo = {
  currentVersion?: string | number;
  latestVersion?: string | number;
  versionDescription?: string;
  downloadUrl?: string;
  deviceCode?: string;
  forceUpdate?: any;
};

const VersionModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState<VersionInfo>({});
  const [progress, setProgress] = useState(0);
  const [preparing, setPreparing] = useState(false);

  const handleClose = () => {
    if (version?.forceUpdate === '1') {
      Modal.warning({
        title: '温馨提示',
        content: '当前版本已过期，请更新到最新版本',
        getContainer: () => (document.getElementsByClassName('version-modal')[0] as HTMLElement) || document.body,
      });
      return;
    }
    setOpen(false);
  };

  // 版本检查函数
  const checkVersion = () => {
    // console.log('开始检查版本更新...');
    // 调用安卓方法，检查版本是否需要更新
    // setOpen(true);
    window.Android?.checkVersionUpdate?.('onVersionCheckResult');
  };

  const heartbeatTimerRef = useRef<any>(null);
  const heartbeatStartedRef = useRef<boolean>(false);

  const sendHeartbeat = async (deviceCode: string) => {
    try {
      await request('/app/push/device/heartbeat', {
        method: 'POST',
        data: { deviceCode },
      });
    } catch (error) {
      console.error('设备心跳上报失败:', error);
    }
  };

  useEffect(() => {
    // 设置回调函数

    window.onVersionCheckResult = (data: any) => {
      console.log('版本检查结果:', data);
      // 如果有新版本，显示弹窗
      if (data) {
        setVersion(data);
        // Modal.info({
        //   title: '温馨提示',
        //   content: typeof data.latestVersion ,
        //   getContainer: () => document.getElementsByClassName('version-modal')[0] || document.body,
        // });
        if (data.latestVersion !== 'null') {
          setPreparing(false);
          setProgress(0);
          setOpen(data.currentVersion !== data.latestVersion);
        }

        // 更新设备在线时间（仅在首次成功检查后启动心跳机制）
        const deviceCode = data?.deviceCode;
        if (deviceCode && !heartbeatStartedRef.current) {
          heartbeatStartedRef.current = true;
          // 立即上报一次
          sendHeartbeat(deviceCode);
          // 后续每1小时上报一次
          heartbeatTimerRef.current = setInterval(
            () => {
              sendHeartbeat(deviceCode);
            },
            60 * 60 * 1000
          );
        }
      }
    };

    // 回调函数
    window.onDownloadResult = (result: any) => {
      console.log('下载状态:', result);

      try {
        const data = JSON.parse(result);

        switch (data.status) {
          case 'started':
            console.log('下载开始，ID:', data.downloadId);
            // setPreparing(false);
            break;
          case 'progress':
            // setPreparing(false);
            if (data.progress > 0) {
              setPreparing(false);
            }
            setProgress(data.progress);
            console.log('下载进度:', `${data.progress}%`);
            break;
          case 'stopped':
            console.log('下载已停止');
            break;
          case 'error':
            console.error('下载错误:', data.message);
            setPreparing(false);
            break;
          default:
            break;
        }
      } catch (e: any) {
        console.error('解析结果失败:', e.message);
      }
    };

    window.onInstallResult = (result: any) => {
      console.log('安装结果:', result);
    };

    // 立即执行一次版本检查
    checkVersion();

    // 设置定时器，每60分钟检查一次版本
    const interval = setInterval(
      () => {
        checkVersion();
      },
      60 * 60 * 1000
    ); // 60分钟 = 60 * 60 * 1000 毫秒

    // 清理定时器
    return () => {
      clearInterval(interval);
      if (heartbeatTimerRef.current) {
        clearInterval(heartbeatTimerRef.current);
        heartbeatTimerRef.current = null;
      }
    };
  }, []);

  // 本地防抖：leading=true, trailing=false
  const createLeadingDebounce = <T extends (...args: any[]) => void>(fn: T, waitMs: number) => {
    let lastInvokeTs = 0;
    return (...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastInvokeTs > waitMs) {
        lastInvokeTs = now;
        fn(...args);
      }
    };
  };

  const debouncedStartDownloadRef = useRef(
    createLeadingDebounce((url: string) => {
      window.Android?.downloadFile?.(url, 'onDownloadResult');
    }, 800)
  );

  const handleClick = () => {
    // 开始下载
    if (preparing || (progress > 0 && progress < 100)) {
      return;
    }
    if (progress >= 100) {
      // 或安装最近下载（默认路径）的APK
      window.Android?.installLastDownloadedApk?.('onInstallResult');
    } else {
      // if (!version.downloadUrl) {
      //   Modal.warning({
      //     title: '温馨提示',
      //     content: '下载地址不可用，请稍后重试',
      //     getContainer: () => (document.getElementsByClassName('version-modal')[0] as HTMLElement) || document.body,
      //   });
      //   setPreparing(false);
      //   return;
      // }
      setPreparing(true);
      debouncedStartDownloadRef.current(version.downloadUrl as string);
    }
  };

  return (
    open && (
      <div className="version-modal">
        <div className="version-modal-mask" />
        <div className="version-modal-wrap">
          {version?.forceUpdate !== '1' && (
            <CloseCircleOutlined
              className="version-modal-close"
              style={{ fontSize: '20px', color: '#fff', cursor: 'pointer', zIndex: 20 }}
              onClick={handleClose}
            />
          )}

          <div className="version-modal-title">
            探索到<span>新版本</span>
            <span>v{version?.latestVersion}</span>
          </div>
          <div className="version-modal-content">
            <div className="version-modal-content-title">更新内容：</div>
            <div className="version-modal-content-content">{version?.versionDescription}</div>
          </div>
          <div className="version-modal-footer">
            <div className="version-modal-btn" onClick={handleClick}>
              {/* eslint-disable-next-line no-nested-ternary */}
              {preparing
                ? '正在准备下载...'
                : progress > 0 && progress < 100
                  ? '下载中...'
                  : progress >= 100
                    ? '下载完成，点击安装'
                    : '立即体验'}{' '}
              {!preparing && progress > 0 && progress < 100 ? `${progress}%` : ''}
            </div>
          </div>
        </div>
      </div>
    )
  );
};

export default VersionModal;
