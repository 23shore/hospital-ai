import "./index.less";

const BtnGroup = ({
    onBack,
  onCancel,
  onPrev,
  onNext,
  onComplete,
  onNextStep,
  disabledKey = ''
}: {
  onBack?: (e: React.MouseEvent) => void;
  onCancel?: (e: React.MouseEvent) => void;
  onPrev?: (e: React.MouseEvent) => void;
  onNext?: (e: React.MouseEvent) => void;
  onComplete?: (e: React.MouseEvent) => void;
  onNextStep?: (e: React.MouseEvent) => void;
  disabledKey?: string;
}) => {
    const btns = [
        {
            key: 'back',
            label: '返回',
            onClick: onBack,
            disabled: disabledKey.includes('back'),
        },
        {
            key: 'cancel',
            label: '取消',
            onClick: onCancel,
            disabled: disabledKey.includes('cancel'),
        },
        {
            key: 'prev',
            label: '上一题',
            onClick: onPrev,
            disabled: disabledKey.includes('prev'),
        },
        {
            key: 'next',
            label: '下一题',
            onClick: onNext,
            disabled: disabledKey.includes('next'),
            type: 'primary',
        },
        {
            key: 'complete',
            label: '完成',
            onClick: onComplete,
            disabled: disabledKey.includes('complete'),
            type: 'primary',
        },
        {
            key: 'nextStep',
            label: '下一步',
            onClick: onNextStep,
            disabled: disabledKey.includes('nextStep'),
            type: 'primary',
        },
    ]
  return (
    <div className="btn-group">
        {
            btns.map(btn => {
                return btn.onClick ? (
                    <div className={`btn-item ${ btn.type === 'primary' ? 'btn-item-primary' : '' } ${ btn.disabled ? 'disabled' : '' }`} onClick={btn.onClick}>
                        {btn.label}
                    </div>
                ) : null
            })
        }
    </div>
  );
};

export default BtnGroup;
