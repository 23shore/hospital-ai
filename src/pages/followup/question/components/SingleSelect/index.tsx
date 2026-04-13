import { Radio } from "antd";
import { QuestionOption } from "@/pages/followup/question/type";

import './index.less'

const SingleSelect = ({
    title, 
    options, 
    styleObj, 
    value,
    onChange,
    disabled
}: {
    title: string, 
    options: QuestionOption[], 
    styleObj?: any, 
    value?: string,
    onChange?: (value: string) => void,
    disabled?: boolean
}) => {
    const handleChange = (e: any) => {
        onChange?.(e.target.value);
    }

    return (
        <div className='answer-question-item' style={styleObj}>
            <div className='answer-question-item-title'>
                <div className='answer-question-item-title-main'>
                    {title}
                </div>
            </div>
            <div className='answer-question-item-content'>
                <Radio.Group 
                    options={options} 
                    onChange={handleChange} 
                    value={value}
                    disabled={disabled}
                />
            </div>
        </div>
    )
}

export default SingleSelect