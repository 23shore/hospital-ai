import { Checkbox } from "antd"
import { QuestionOption } from "../../type"

import './index.less'

const MultiSelect = ({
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
    value?: string[],
    onChange?: (values: string[]) => void,
    disabled?: boolean
}) => {
    const handleChange = (checkedValues: string[]) => {
        onChange?.(checkedValues);
    }

    return (
        <div className='answer-question-item' style={styleObj}>
            <div className='answer-question-item-title'>
                <div className='answer-question-item-title-main'>
                    {title}
                </div>
            </div>
            <div className='answer-question-item-content'>
                <Checkbox.Group 
                    options={options} 
                    value={value}
                    onChange={handleChange}
                    disabled={disabled}
                />
            </div>
        </div>
    )
}

export default MultiSelect