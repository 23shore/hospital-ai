/* eslint-disable react/react-in-jsx-scope */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import './index.less';

interface RuleItem {
  name: string;
  value: number;
}

interface RuleProps {
  list?: RuleItem[];
  back?: (data: { value: number }) => void;
  endback?: (data: { value: number }) => void;
  defaultValue?: number;
  unitAmount?: number;
  unitWidth?: number;
  touchMin?: number;
  touchMax?: number;
  min?: number;
  max?: number;
  fixed?: number;
  reapanint?: boolean;
  disabled?: boolean;
  className?: string;
}

const RuleLine: React.FC<RuleProps> = ({
  list = [
    { name: '80', value: 80 },
    { name: '90', value: 90 },
    { name: '100', value: 100 },
    { name: '110', value: 110 },
    { name: '120', value: 120 },
    { name: '130', value: 130 },
    { name: '140', value: 140 },
    { name: '150', value: 150 },
    { name: '160', value: 160 },
    { name: '170', value: 170 },
    { name: '180', value: 180 },
    { name: '190', value: 190 },
    { name: '200', value: 200 },
    { name: '210', value: 210 },
    { name: '220', value: 220 },
    { name: '230', value: 230 },
    { name: '240', value: 240 },
    { name: '250', value: 250 },
  ],
  defaultValue = 170,
  reapanint = false,
  back = () => {},
  endback = () => {},
  unitAmount = 5,
  unitWidth = 20,
  touchMin = 90,
  touchMax = 240,
  min = 80,
  max = 300,
  fixed = 0,
  disabled = false,
  className = '',
}) => {
  // State
  const [state, setState] = useState({
    list,
    lenArr: Array(list.length).fill(0),
    lineArr: Array((max - min) / unitAmount + 1).fill(0),
    min,
    unitWidth,
    unitAmount,
    touchMin,
    touchMax,
    value: defaultValue,
    defaultValue,
  });

  // Refs
  const wrapLayRef = useRef<HTMLDivElement>(null);
  const lineLightRef = useRef<HTMLDivElement>(null);
  const stepLayRef = useRef<HTMLDivElement>(null);
  const stepTouchRef = useRef<HTMLDivElement>(null);
  const stepLayClientWidthRef = useRef<number>(0);
  const stepLeftRef = useRef<number>(0);
  const startXRef = useRef<number>(0);

  // 设置线条类型样式
  const setLineType = useCallback(
    (pol: number): string => {
      const { touchMin, touchMax, value } = state;
      // 小于最小可以拖动值 添加样式 "disabled over-min"
      if (touchMin > pol) {
        return 'disabled over-min';
      }
      // 大于最大可以拖动值 添加样式 "disabled over-max"
      if (touchMax < pol) {
        return 'disabled over-max';
      }
      // 当前值大于可拖动范围值时 添加 "over"
      if (value >= pol) {
        return 'over';
      }
      return '';
    },
    [state]
  );

  // 移动处理
  const move = useCallback(
    (e: TouchEvent) => {
      const { min, touchMin, touchMax, unitAmount, unitWidth } = state;

      let pageX = e.touches[0].pageX - startXRef.current + stepLeftRef.current; // 当前x轴坐标
      let onValue = (
        min +
        -((pageX - stepLayClientWidthRef.current / 2) * unitAmount) / unitWidth
      ).toFixed(fixed); // 当前值

      if (Number(onValue) <= touchMin) {
        // 设置拖动最小值
        onValue = touchMin.toString();
        const left =
          ((touchMin - min) / unitAmount) * unitWidth -
          stepLayClientWidthRef.current / 2;
        pageX = -left;
      } else if (Number(onValue) >= touchMax) {
        // 设置拖动最大值
        onValue = touchMax.toString();
        const left =
          ((touchMax - min) / unitAmount) * unitWidth -
          stepLayClientWidthRef.current / 2;
        pageX = -left;
      }

      // 设置 stepTouch left 值
      if (stepTouchRef.current) {
        stepTouchRef.current.style.left = `${pageX}px`;
      }

      // back
      back({
        value: Number(onValue),
      });

      // 设置 state
      setState(prev => ({
        ...prev,
        value: Number(onValue),
      }));
    },
    [state, fixed, back]
  );

  // 事件处理函数
  const eventEnd = useCallback(() => {
    const { value } = state;
    if (endback) {
      endback({
        value,
      });
    }
  }, [state, endback]);

  const eventStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) {
        return false;
      }
      // 开始拖动前   获取当前的 x轴坐标和 拖动按钮 left 值
      if (stepTouchRef.current) {
        stepLeftRef.current = stepTouchRef.current.offsetLeft;
      }
      startXRef.current = e.touches[0].pageX;
      return true;
    },
    [disabled]
  );

  const eventMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) {
        return false;
      }
      // 阻止window窗体滚动
      e.preventDefault && e.preventDefault();
      move(e.nativeEvent);
      return true;
    },
    [disabled, state, fixed, back]
  );

  // Effects
  useEffect(() => {
    const len = list.length;
    const lenArr = Array(len).fill(0);
    const lineArr = Array((max - min) / unitAmount + 1).fill(0);

    setState(prev => ({
      ...prev,
      list,
      lenArr,
      lineArr,
      defaultValue,
      unitWidth,
      unitAmount,
      touchMin,
      touchMax,
      value: defaultValue,
    }));
  }, [list, unitAmount, defaultValue, unitWidth, min, max, touchMin, touchMax]);

  useEffect(() => {
    if (reapanint) {
      const len = list.length;
      const lenArr = Array(len).fill(0);
      const lineArr = Array((max - min) / unitAmount + 1).fill(0);

      setState(prev => ({
        ...prev,
        list,
        lenArr,
        lineArr,
        defaultValue,
        unitWidth,
        unitAmount,
        touchMin,
        touchMax,
        value: defaultValue,
      }));
    }
  }, [
    reapanint,
    list,
    unitAmount,
    defaultValue,
    unitWidth,
    min,
    max,
    touchMin,
    touchMax,
  ]);

  useEffect(() => {
    if (stepLayRef.current && stepTouchRef.current) {
      const stepLayClientWidth = stepLayRef.current.clientWidth;
      stepLayClientWidthRef.current = stepLayClientWidth;
      const { min, unitAmount, unitWidth } = state;
      const left =
        ((state.defaultValue - min) / unitAmount) * unitWidth -
        stepLayClientWidth / 2;
      stepTouchRef.current.style.left = `${-left}px`;
    }
  }, [state.defaultValue, state.min, state.unitAmount, state.unitWidth]);

  const {
    list: stateList,
    lenArr,
    lineArr,
    min: stateMin,
    unitWidth: stateUnitWidth,
    unitAmount: stateUnitAmount,
  } = state;

  return (
    <div
      className={`pile-slider pile-step-slider ${className}`}
      onTouchEnd={eventEnd}
      onTouchMove={eventMove}
      onTouchStart={eventStart}
    >
      <div className="pile-slider-rule" ref={wrapLayRef}>
        <div className="line-layout">
          <div className="line-bg" />
          <div className="line-light" ref={lineLightRef}>
            <span className="pole-btn" />
          </div>
        </div>
      </div>
      <div className="step-wrap" ref={stepLayRef}>
        <div className="step-touch" ref={stepTouchRef}>
          <ul className="step-line">
            {lineArr.map((re, idx) => (
              <li
                key={idx}
                className={setLineType(idx * stateUnitAmount + stateMin)}
                style={{ left: `${stateUnitWidth * idx}px` }}
              />
            ))}
          </ul>
          <ul className="step-name">
            {lenArr.map((re, index) => (
              <li
                key={index}
                className={setLineType(stateList[index].value)}
                style={{
                  left: `${((Number(stateList[index].value) - stateMin) / stateUnitAmount) * stateUnitWidth}px`,
                }}
              >
                <span className="step-title">{stateList[index].name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

// PropTypes for backward compatibility
RuleLine.propTypes = {
  list: PropTypes.array,
  back: PropTypes.func,
  endback: PropTypes.func,
  defaultValue: PropTypes.number,
  unitAmount: PropTypes.number,
  unitWidth: PropTypes.number,
  touchMin: PropTypes.number,
  touchMax: PropTypes.number,
  min: PropTypes.number,
  max: PropTypes.number,
  fixed: PropTypes.number,
  reapanint: PropTypes.bool,
  disabled: PropTypes.bool,
  className: PropTypes.string,
};

export default RuleLine;
