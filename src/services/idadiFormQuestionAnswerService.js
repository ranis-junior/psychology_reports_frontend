import httpClient from '@/utils/httpClient.js';

export const IdadiFormQuestionAnswerService = {
    async getIdadiFormQuestionsAnswer(idPatient) {
        return await httpClient.get(
            `/api/idadi-form-question-patient/${idPatient}/`);
    },
    async saveIdadiFormQuestionsAnswer(answerList) {
        return await httpClient.post(
            `/api/idadi-form-question-patient/batch/`, JSON.stringify(answerList), {
                'Content-Type': 'application/json',
            });
    },
    async updateIdadiFormQuestionsAnswer(answerList) {
        return await httpClient.put(
            `/api/idadi-form-question-patient/batch/`, JSON.stringify(answerList), {
                'Content-Type': 'application/json',
            });
    },
    async deleteAllAnswers(idPatient) {
        return await httpClient.delete(
            `/api/idadi-form-question-patient/by-patient/${idPatient}/`);
    }
};