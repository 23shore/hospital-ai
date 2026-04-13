/* eslint-disable react/react-in-jsx-scope */
import { Rate } from 'antd';
import './index.less';

const RateComponent = ({
  title,
  styleObj,
  value,
  onChange,
  readOnly,
}: {
  title: string;
  styleObj?: any;
  value?: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
}) => {
  const handleChange = (rateValue: number) => {
    onChange?.(rateValue);
  };

  return (
    <div className="answer-question-item" style={styleObj}>
      <div className="answer-question-item-title">
        <div className="answer-question-item-title-main">{title}</div>
      </div>
      <div className="answer-question-item-content">
        <Rate
          value={value}
          onChange={handleChange}
          disabled={readOnly}
          style={{
            fontSize: '36px',
          }}
        />
      </div>
    </div>
  );
};

export default RateComponent;
