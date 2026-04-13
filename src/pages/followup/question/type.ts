/*
 * @Author: Marshall
 * @Date: 2025-07-17 00:06:14
 * @LastEditors: Marshall
 * @LastEditTime: 2025-07-29 09:49:31
 * @Description:
 * @FilePath: /hospital-ai-helper/src/pages/followup/question/type.ts
 */
export type QuestionOption = {
    label: string;
    value: string;
    children?: Question;
    relQuestionIds: string;
}

export type Question = {
    title: string;
    type: string;
    questionId: string;
    options: QuestionOption[];
    isDynamic: boolean;
    parentQuestionId: string;
}
