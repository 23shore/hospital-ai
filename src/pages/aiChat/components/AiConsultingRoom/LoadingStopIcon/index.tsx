import React from 'react';

interface LoadingStopIconProps {
  color?: string;
  className?: string;
}

const LoadingStopIcon: React.FC<LoadingStopIconProps> = ({
  color = '#016ff9',
  className,
}) => {
  return (
    <svg
      color={color}
      viewBox="0 0 1000 1000"
      xmlns="http://www.w3.org/2000/svg"
      className={`ant-sender-actions-btn-loading-icon ${className || ''}`}
      style={{
        cursor: 'pointer',
      }}
    >
      <title>Stop Loading</title>
      <rect fill={color} height="250" rx="24" ry="24" width="250" x="375" y="375" />
      <circle cx="500" cy="500" fill="none" r="450" stroke={color} strokeWidth="100" opacity="0.45" />
      <circle cx="500" cy="500" fill="none" r="450" stroke={color} strokeWidth="100" strokeDasharray="600 9999999">
        <animateTransform attributeName="transform" dur="1s" from="0 500 500" repeatCount="indefinite" to="360 500 500" type="rotate" />
      </circle>
    </svg>
  );
};

export default LoadingStopIcon;
