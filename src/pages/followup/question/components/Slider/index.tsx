import { Slider } from "antd"

import './index.less'

const SliderComponent = ({
    title, 
    styleObj, 
    value,
    onChange,
    readOnly,
    min = 60,
    max = 100,
    step = 1,
    marks
}: {
    title: string, 
    styleObj?: any,
    value?: number,
    onChange?: (value: number) => void,
    readOnly?: boolean,
    min?: number,
    max?: number,
    step?: number,
    marks?: Record<number, string>
}) => {
    const handleChange = (value: number) => {
        onChange?.(value);
    }

    return (
        <div className='answer-question-item' style={styleObj}>
            <div className='answer-question-item-title'>
                <div className='answer-question-item-title-main'>
                    {title}
                </div>
            </div>
            <div className='answer-question-item-content' id='answer-question-item-content'>
                <Slider 
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={handleChange}
                    disabled={readOnly}
                    marks={marks}
                    tooltip={{
                        formatter: (value) => `${value}%`,
                        open: true,
                        getPopupContainer: () => document.getElementById('answer-question-item-content') as HTMLElement
                    }}
                />
            </div>
        </div>
    )
}

export default SliderComponent
