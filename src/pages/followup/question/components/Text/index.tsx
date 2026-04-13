import { Input } from "antd"

import './index.less'

const Text = ({
    title, 
    styleObj, 
    value,
    onChange,
    readOnly
}: {
    title: string, 
    styleObj?: any,
    value?: string,
    onChange?: (value: string) => void,
    readOnly?: boolean
}) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
                <Input 
                    placeholder="请输入"
                    value={value}
                    onChange={handleChange}
                    readOnly={readOnly}
                />
            </div>
        </div>
    )
}

export default Text